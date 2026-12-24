// ---------- Level 37（Sublimity / Pool Rooms）の部屋のつくり ----------
// 幅のちがう行と列で区切った部屋を、丸い門や四角い門でつなぐ。部屋の中には、曲がった壁（線の集まり）・円柱・段・らせん階段を置く
// 高さ：床 0 / 水面 P37.WL / 天井は部屋ごと（cz）。穴の部屋だけは床が水面より高い（fz）
// 部屋：{ x0,y0,x1,y1, cz, fz, kind, side[4]（東・西・南・北の壁）, segs, circ, boxes, spiral, hole, sun, tile }
// 壁：null（ただの壁）/ { t:'gate', k:0 丸 1 四角, uc, zc, R, hw, zt } / { t:'win', uc, hw, z0, z1 } / { t:'dead', …門と同じ, dep, use }
const P37 = { WL: .2, TH: .13, EYE: .52, STEP: .15, G: .1, AG: .4 };

function buildLevel37(seed) {
  const R = mulberry32(seed), rr = (a, b) => a + R() * (b - a), { WL, TH } = P37;
  const cw = [6.4, 7, 1.7, 1.7, 1.7, 1.7, 1.7, 7, 6.4, 7, 36], rh = [6.4, 7, 6.6, 7, 6.4], NX = cw.length, NY = rh.length, xs = [1], ys = [1];
  for (const v of cw) xs.push(xs[xs.length - 1] + v); for (const v of rh) ys.push(ys[ys.length - 1] + v);
  const band = i => i >= 2 && i <= 6, big = [0, 1, 7, 8, 9], cells = [];
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) cells.push({ i, j, id: j * NX + i, x0: xs[i], y0: ys[j], x1: xs[i + 1], y1: ys[j + 1], cx: (xs[i] + xs[i + 1]) / 2, cy: (ys[j] + ys[j + 1]) / 2, cz: band(i) ? 1.62 : rr(1.5, 1.95), fz: 0, kind: band(i) ? 'band' : i === 10 ? 'none' : 'pool', side: [null, null, null, null], segs: [], circ: [], boxes: [], spiral: null, hole: null, sun: null, tile: R() < .4 ? 1 : 0 });
  const C = (i, j) => cells[j * NX + i];
  // ---- 部屋の種類 ----
  const pool = []; for (let j = 0; j < NY; j++) for (const i of big) if (!(i === 1 && j === 1)) pool.push(C(i, j));
  for (let k = pool.length - 1; k > 0; k--) { const m = (R() * (k + 1)) | 0; [pool[k], pool[m]] = [pool[m], pool[k]]; }
  C(1, 1).kind = 'spiral'; const pit = pool.find(c => c.i >= 7 && c.i <= 8 && c.j > 0 && c.j < 4); pit.kind = 'pit'; pool.splice(pool.indexOf(pit), 1);
  const far = pool.find(c => c.i === 8 || c.i === 9); far.kind = 'spiral'; pool.splice(pool.indexOf(far), 1);
  pool.forEach((c, k) => { c.kind = k < 9 ? 'curve' : k < 18 ? 'cols' : 'pool'; });
  for (const c of cells) { if (c.kind === 'spiral') { c.cz = 1.75; c.tile = 1; } if (c.kind === 'pit') { c.cz = 2.5; c.fz = WL + .16; c.tile = 1; } if (c.kind === 'curve') c.tile = 0; }
  // ---- 門でつなぐ：まず全部つながる木、そのあと寄り道 ----
  const par = cells.map((_, k) => k), find = k => par[k] === k ? k : (par[k] = find(par[k])), edges = [];
  for (let j = 0; j < NY; j++) for (let i = 0; i < 10; i++) { if (i < 9) edges.push([C(i, j), C(i + 1, j), 0]); if (j < NY - 1 && !band(i) && !(i === 1 && j === 0)) edges.push([C(i, j), C(i, j + 1), 2]); }
  for (let k = edges.length - 1; k > 0; k--) { const m = (R() * (k + 1)) | 0; [edges[k], edges[m]] = [edges[m], edges[k]]; }
  edges.sort((a, b) => (band(a[0].i) && band(a[1].i) ? 0 : 1) - (band(b[0].i) && band(b[1].i) ? 0 : 1));
  const gate = (a, b, s) => {
    const inBand = band(a.i) || band(b.i), mid = s < 2 ? (a.y0 + a.y1) / 2 : (a.x0 + a.x1) / 2, top = Math.min(a.cz, b.cz) - .1, dry = Math.max(a.fz, b.fz), free = !inBand && a.kind !== 'pit' && b.kind !== 'pit';
    const round = inBand ? a.j % 2 === 1 : R() < .62, uc = mid + (free ? rr(-1.1, 1.1) : 0); let g;
    if (round) { const r = inBand ? .94 : dry ? .74 : rr(.6, .8), zc = inBand ? .42 : dry ? dry + .36 : Math.min(top - r, rr(.36, .5)); g = { t: 'gate', k: 0, uc, zc, R: r, hw: r, zt: zc + r }; }
    else g = { t: 'gate', k: 1, uc, zc: 0, R: 0, hw: inBand ? 1.9 : rr(.5, 1.15), zt: inBand ? 1.34 : dry ? 1.4 : rr(1.05, top) };
    a.side[s] = g; b.side[s + 1] = g; par[find(a.id)] = find(b.id);
  };
  for (const [a, b, s] of edges) if (find(a.id) !== find(b.id)) gate(a, b, s);
  for (const [a, b, s] of edges) if (!a.side[s] && R() < .3) gate(a, b, s);
  // ---- めったに無い、長い廊下（Level 4 へ） ----
  const hj = [0, 1, 2, 3, 4].filter(j => C(9, j).kind !== 'pit')[(R() * 4) | 0], hall = C(10, hj), from = C(9, hj), hg = { t: 'gate', k: 0, uc: hall.cy, zc: .42, R: .6, hw: .6, zt: 1.02 };
  from.side[0] = hg; hall.side[1] = hg; hall.kind = 'hall'; hall.cz = 1.3; hall.tile = 0;
  // ---- 窓（低い日の光が、まっすぐ差し込む） ----
  const DX = [1, -1, 0, 0], DY = [0, 0, 1, -1];
  for (const c of cells) {
    if (c.kind === 'none' || c.kind === 'hall' || c.kind === 'pit') continue;
    const free = [1, 3, 2, 0].filter(s => !c.side[s] && !(band(c.i) && s < 2)); if (!free.length) continue;
    const must = c.i === 1 && c.j === 1; if (!must && R() > (band(c.i) ? .34 : c.kind === 'cols' ? .55 : .72)) continue;
    const s = free[(R() * Math.min(2, free.length)) | 0], len = s < 2 ? c.y1 - c.y0 : c.x1 - c.x0, sp = c.kind === 'spiral', hw = sp ? rr(1.15, 1.5) : band(c.i) ? .5 : c.kind === 'curve' ? rr(.7, 1.1) : rr(.8, 2), lat = band(c.i) ? rr(-.2, .2) : rr(.25, .6) * (R() < .5 ? -1 : 1), uc = (s < 2 ? c.cy : c.cx) + (sp ? lat * 3 : c.kind === 'curve' || band(c.i) ? 0 : (len / 2 - hw - .5) * rr(.2, .8) * Math.sign(lat));
    const n = Math.hypot(1, lat), win = { t: 'win', uc, hw, z0: rr(.3, .5), z1: c.cz - (sp ? .06 : rr(.08, .3)) }; c.side[s] = win;
    c.sun = { dx: (DX[s] + (s >= 2 ? lat : 0)) / n, dy: (DY[s] + (s < 2 ? lat : 0)) / n, tan: rr(.13, .22), aps: [p37Ap(c, s, win)], src: c };
  }
  // となりの部屋の日の光が、門を抜けて届く
  for (const c of cells) if (!c.sun) for (let s = 0; s < 4; s++) { const g = c.side[s], b = g && g.t === 'gate' && cells[c.id + [1, -1, NX, -NX][s]]; if (b && b.sun && b.sun.src === b && b.side[s] && b.side[s].t === 'win') { c.sun = { ...b.sun, aps: [p37Ap(c, s, g), ...b.sun.aps] }; break; } }
  // ---- 部屋の中身 ----
  const sprites = [], w = { name: 'level37', open: true, pool: true, MW: Math.ceil(xs[NX] + 1), MH: Math.ceil(ys[NY] + 1), map: new Uint8Array(0), nmask: new Uint8Array(1), LR: 1, fogK: .012, eye: P37.EYE, fog: [74, 86, 66], sprites, boxes: null, tex: {}, floor: new Uint8Array(0), floorVar: new Uint8Array(0), cells, xs, ys, NX, NY, pit, hall, t: 0, feet: 0 };
  for (const c of cells) {
    if (c.kind === 'curve') p37Curve(c, R);
    if (c.kind === 'spiral') { const a0 = R() * 6.28, d = R() < .5 ? 1 : -1; c.circ.push([c.cx, c.cy, .42]); c.hole = { x: c.cx, y: c.cy, r: 1.32, up: 1, top: c.cz + 2.3 }; c.spiral = { x: c.cx, y: c.cy, ri: .42, ro: 1.26, n: 14, rise: .075, z: .075, K: 33, a0: c.i === 1 && c.j === 1 ? 2.2 : a0, d: c.i === 1 && c.j === 1 ? -1 : d, th: .075 }; }
    if (c.kind === 'pit') {
      c.hole = { x: c.cx, y: c.cy, r: 2.05, up: 0, bot: -7, wl: -.4 }; const a0 = [0, 3.1416, 1.5708, -1.5708][Math.max(0, [0, 1, 2, 3].find(s => c.side[s] && c.side[s].t === 'gate') ?? 0)];
      c.spiral = { x: c.cx, y: c.cy, ri: 1.08, ro: 2.05, n: 20, rise: -.11, z: c.fz - .11, K: 20, a0, d: 1, th: 9 };
      // まるい壁。門の所だけ開ける
      const r = Math.min(c.x1 - c.x0, c.y1 - c.y0) / 2 - TH - .04, n = 64; let run = null; const pt = k => [c.cx + Math.cos(k / n * 6.2832) * r, c.cy + Math.sin(k / n * 6.2832) * r];
      const gap = k => { const a = (k + .5) / n * 6.2832, X = Math.cos(a), Y = Math.sin(a); for (let s = 0; s < 4; s++) if (c.side[s] && X * DX[s] + Y * DY[s] > 0 && Math.abs(s < 2 ? Y : X) * r < .82) return true; return false; };
      let u = 0; for (let k = 0; k < n; k++) if (!gap(k)) { const a = pt(k), b = pt(k + 1); p37Seg(c, a[0], a[1], b[0], b[1], u); u += Math.hypot(b[0] - a[0], b[1] - a[1]); } else {
        if (!gap((k + n - 1) % n) || !gap((k + 1) % n)) { const e = pt(gap((k + n - 1) % n) ? k + 1 : k), s = [0, 1, 2, 3].sort((p, q) => (DX[q] * (e[0] - c.cx) + DY[q] * (e[1] - c.cy)) - (DX[p] * (e[0] - c.cx) + DY[p] * (e[1] - c.cy)))[0]; p37Seg(c, e[0], e[1], s === 0 ? c.x1 : s === 1 ? c.x0 : e[0], s === 2 ? c.y1 : s === 3 ? c.y0 : e[1], 0); }
      }
    }
    if (c.kind === 'cols') {
      const nx = 2 + (R() * 2 | 0), ny = 2 + (R() * 2 | 0), r = rr(.2, .34), sq = R() < .3; for (let a = 0; a < nx; a++) for (let b = 0; b < ny; b++) { if (R() < .14) continue; const x = c.x0 + (a + .5) / nx * (c.x1 - c.x0), y = c.y0 + (b + .5) / ny * (c.y1 - c.y0); if (sq) p37Block(c, x - r, y - r, x + r, y + r); else c.circ.push([x, y, r]); }
    }
    if (c.kind === 'pool' && R() < .75) { const x = c.cx + rr(-.8, .8), y = c.cy + rr(-.8, .8), a = rr(.5, 1.1), b = rr(.5, 1.1); for (let k = 0; k < 3; k++) c.boxes.push([x - a + k * .22, y - b + k * .22, x + a - k * .22, y + b - k * .22, (k + 1) * .11]); }
    if (c === hall) { const y = c.cy; p37Seg(c, c.x0, y - .62, c.x1, y - .62, 0); p37Seg(c, c.x1, y + .62, c.x0, y + .62, 0); c.side[0] = { t: 'win', uc: y, hw: 9, z0: -1, z1: 9 }; }
    // 壁ぎわの白い段
    if (band(c.i) && c.j % 2 === 1 && R() < .4) { const y = R() < .5 ? c.y0 + TH : c.y1 - TH, d = y < c.cy ? 1 : -1; for (let k = 0; k < 3; k++) { const e = y + d * (1.25 - k * .3); c.boxes.push([c.x0 + TH, Math.min(y, e), c.x1 - TH, Math.max(y, e), .12 * (k + 1)]); } }
  }
  // 穴の部屋へ上がる段
  for (let s = 0; s < 4; s++) { const g = pit.side[s]; if (!g || g.t !== 'gate') continue; const b = cells[pit.id + [1, -1, NX, -NX][s]]; for (let k = 0; k < 2; k++) { const d = TH + (2 - k) * .26, h = .12 * (k + 1), q = .8; b.boxes.push(s === 0 ? [b.x0 - .01, g.uc - q, b.x0 + d, g.uc + q, h] : s === 1 ? [b.x1 - d, g.uc - q, b.x1 + .01, g.uc + q, h] : s === 2 ? [g.uc - q, b.y0 - .01, g.uc + q, b.y0 + d, h] : [g.uc - q, b.y1 - d, g.uc + q, b.y1 + .01, h]); } }
  // ---- 小さなトンネル（Level 43）と、別の出口（Level 330） ----
  const spots = []; for (const c of cells) if (c.kind === 'cols' || c.kind === 'pool' || c.kind === 'spiral') for (let s = 0; s < 4; s++) if (!c.side[s]) spots.push([c, s]);
  for (let k = spots.length - 1; k > 0; k--) { const m = (R() * (k + 1)) | 0; [spots[k], spots[m]] = [spots[m], spots[k]]; }
  spots.sort((a, b) => (a[0] === C(1, 1)) - (b[0] === C(1, 1)));
  spots.slice(0, 4).forEach(([c, s], k) => {
    const small = k < 2; if (!l20Has(small ? 'Level 43' : 'Level 330')) return;   // まだ無い階層への口は開けない
    const uc = (s < 2 ? c.cy : c.cx) + rr(-1.4, 1.4), g = small ? { t: 'dead', k: 0, uc, zc: .44, R: .3, hw: .3, zt: .74, dep: 3.2 } : { t: 'dead', k: 1, uc, zc: 0, R: 0, hw: .4, zt: 1.08, dep: 3 };
    c.side[s] = g; sprites.push({ x: s === 0 ? c.x1 - TH : s === 1 ? c.x0 + TH : uc, y: s === 2 ? c.y1 - TH : s === 3 ? c.y0 + TH : uc, w: 0, h: 0, r: 0, hidden: true, use: small ? 'l37tunnel' : 'l37door', nx: -DX[s], ny: -DY[s] });
  });
  // 「-206」と表示された扉：最初の部屋にいちばん近い、空いている壁（暗い出口を置いたあとなので、ほかの置き場所は変わらない）
  { const s1 = C(1, 1), rest = spots.slice(4).sort((a, b) => (a[0] === s1) - (b[0] === s1) || Math.hypot(a[0].cx - s1.cx, a[0].cy - s1.cy) - Math.hypot(b[0].cx - s1.cx, b[0].cy - s1.cy));
    // 柱や段に隠れない所を選ぶ
    const clear = (c, s, uc) => [.45, .8, 1.2, 1.6, 2.1, 2.6].every(d => [-.4, 0, .4].every(q => { const x = s < 2 ? (s ? c.x0 + TH + d : c.x1 - TH - d) : uc + q, y = s < 2 ? uc + q : s === 3 ? c.y0 + TH + d : c.y1 - TH - d; return !p37Hit(w, x, y, .05) && !c.boxes.some(b => x > b[0] && x < b[2] && y > b[1] && y < b[3]); }));
    let hit = null; for (const [c, s] of rest) { for (const o of [0, .8, -.8, 1.5, -1.5]) if (!hit && clear(c, s, (s < 2 ? c.cy : c.cx) + o)) hit = [c, s, (s < 2 ? c.cy : c.cx) + o]; if (hit) break; } if (!hit && rest[0]) hit = [...rest[0], rest[0][1] < 2 ? rest[0][0].cy : rest[0][0].cx];
    if (hit) { const [c, s, uc] = hit; c.side[s] = { t: 'dead', k: 1, uc, zc: 0, R: 0, hw: .42, zt: 1.06, dep: .22, neon: true, s }; w.neonAt = sprites[sprites.push({ x: s === 0 ? c.x1 - TH : s === 1 ? c.x0 + TH : uc, y: s === 2 ? c.y1 - TH : s === 3 ? c.y0 + TH : uc, w: 0, h: 0, r: 0, hidden: true, use: 'l37neon', nx: -DX[s], ny: -DY[s] }) - 1]; } }
  w.seed = seed; w.groundZ = (x, y) => p37Ground(w, x, y, 0); w.blockFn = (x, y) => p37Blocked(w, x, y); w.sampleFn = (m, x, y) => p37Amb(w, x, y);
  p37Bake(w);
  // 最初の部屋：らせん階段と、丸い門が見える所
  const s0 = C(1, 1); let best = null; for (let k = 0; k < 24; k++) { const a = k / 24 * 6.2832, x = s0.cx + Math.cos(a) * 2.75, y = s0.cy + Math.sin(a) * 2.75, sun = s0.sun, v = sun ? Math.cos(a - Math.atan2(sun.dy, sun.dx) - .95) : R(); if (!p37Hit(w, x, y, .25) && (!best || v > best.v)) best = { x, y, v, a: a + Math.PI + .12 }; }
  w.spawn = best || { x: s0.x0 + 1, y: s0.y0 + 1, a: .8 }; w.spawnUp = w.spawn; return w;
}
const p37Ap = (c, s, g) => ({ ax: s < 2 ? 0 : 1, p: s === 0 ? c.x1 : s === 1 ? c.x0 : s === 2 ? c.y1 : c.y0, k: g.t === 'win' ? 2 : g.k, uc: g.uc, zc: g.zc, R: g.R, hw: g.hw, z0: g.t === 'win' ? g.z0 : -1, z1: g.t === 'win' ? g.z1 : g.zt });
// 線の壁：[x0,y0,x1,y1,u0,長さ,法線x,法線y]。法線は (y1-y0, -(x1-x0)) の向きで、描くときに見ている側へ向ける
function p37Seg(c, x0, y0, x1, y1, u, n0, n1) { const l = Math.hypot(x1 - x0, y1 - y0); if (l < 1e-4) return; const nx = (y1 - y0) / l, ny = (x0 - x1) / l; c.segs.push([x0, y0, x1, y1, u, l, nx, ny, n0 || null, n1 || null]); }
function p37Block(c, x0, y0, x1, y1) { p37Seg(c, x0, y0, x1, y0, 0); p37Seg(c, x1, y0, x1, y1, 0); p37Seg(c, x1, y1, x0, y1, 0); p37Seg(c, x0, y1, x0, y0, 0); }
// 曲がりくねった通路：門どうしを曲線で結び、その太さの分だけ残して、まわりを壁にする（境目を線でなぞる）
function p37Curve(c, R) {
  const TH = P37.TH, X0 = c.x0 + TH, Y0 = c.y0 + TH, X1 = c.x1 - TH, Y1 = c.y1 - TH, hx = c.cx + (R() - .5) * 1.8, hy = c.cy + (R() - .5) * 1.8, hub = .85 + R() * .5, pts = [];
  for (let s = 0; s < 4; s++) {
    const g = c.side[s]; if (!g) continue; const ex = s === 0 ? c.x1 : s === 1 ? c.x0 : g.uc, ey = s === 2 ? c.y1 : s === 3 ? c.y0 : g.uc, ix = s === 0 ? -1 : s === 1 ? 1 : 0, iy = s === 2 ? -1 : s === 3 ? 1 : 0, wg = (R() - .5) * 4.4, ax = ex + ix * 1.9, ay = ey + iy * 1.9, bx = (hx + ax) / 2 - iy * wg * .5 + ix * .2, by = (hy + ay) / 2 + ix * wg * .5 + iy * .2, r1 = Math.max(.62, g.hw + .1);
    for (let k = 0; k <= 26; k++) { const t = k / 26, a = (1 - t) ** 3, b = 3 * (1 - t) ** 2 * t, d = 3 * (1 - t) * t * t, e = t ** 3; pts.push([ex * a + ax * b + bx * d + hx * e, ey * a + ay * b + by * d + hy * e, r1 + (.6 + .22 * Math.sin(k * .4 + wg * 3) - r1) * Math.min(1, t * 2.2)]); }
  }
  const n = 40, sx = (X1 - X0) / n, sy = (Y1 - Y0) / n, f = new Float32Array((n + 1) * (n + 1));
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = X0 + i * sx, y = Y0 + j * sy; let m = Math.hypot(x - hx, y - hy) - hub, q = 0; for (const p of pts) q += Math.exp(-(Math.hypot(x - p[0], y - p[1]) - p[2]) * 9); m = -Math.log(Math.exp(-m * 9) + q * .6 + 1e-20) / 9; f[j * (n + 1) + i] = m; }
  // 境目をつなげて 1 本の線にする
  const out = new Map(), key = (h, i, j) => (j * (n + 1) + i) * 2 + h, P = (h, i, j) => { const a = f[j * (n + 1) + i], b = h ? f[(j + 1) * (n + 1) + i] : f[j * (n + 1) + i + 1], t = a / (a - b); return [X0 + (i + (h ? 0 : t)) * sx, Y0 + (j + (h ? t : 0)) * sy]; }, pos = new Map(), adj = (a, b) => { if (!out.has(a)) out.set(a, []); out.get(a).push(b); };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const a = f[j * (n + 1) + i] < 0, b = f[j * (n + 1) + i + 1] < 0, d = f[(j + 1) * (n + 1) + i + 1] < 0, e = f[(j + 1) * (n + 1) + i] < 0, E = []; const put = (h, x, y) => { const k = key(h, x, y); if (!pos.has(k)) pos.set(k, P(h, x, y)); E.push(k); };
    if (a !== b) put(0, i, j); if (b !== d) put(1, i + 1, j); if (d !== e) put(0, i, j + 1); if (e !== a) put(1, i, j);
    for (let k = 0; k + 1 < E.length; k += 2) { adj(E[k], E[k + 1]); adj(E[k + 1], E[k]); }
  }
  const used = new Set(), walk = s => { const ch = [s]; used.add(s); let k = s; for (;;) { const nx = (out.get(k) || []).find(q => !used.has(q)); if (nx === undefined) { if (ch.length > 2 && (out.get(k) || []).includes(s)) ch.push(s); break; } used.add(nx); ch.push(nx); k = nx; } return ch; }, chains = [];
  for (const [k, v] of out) if (v.length === 1 && !used.has(k)) chains.push(walk(k)); for (const k of out.keys()) if (!used.has(k)) chains.push(walk(k));
  for (const ch of chains) {
    let p = ch.map(k => pos.get(k)); for (let q = 0; q < 2; q++) p = p.map((a, i) => i === 0 || i === p.length - 1 ? a : [(p[i - 1][0] + a[0] * 2 + p[i + 1][0]) / 4, (p[i - 1][1] + a[1] * 2 + p[i + 1][1]) / 4]);
    const p2 = p.filter((_, i) => i % 2 === 0 || i === p.length - 1), N = p2.map((a, i) => { const q = p2[Math.max(0, i - 1)], r = p2[Math.min(p2.length - 1, i + 1)], l = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1; return [(r[1] - q[1]) / l, (q[0] - r[0]) / l]; }); let u = 0;
    for (let i = 0; i + 1 < p2.length; i++) { p37Seg(c, p2[i][0], p2[i][1], p2[i + 1][0], p2[i + 1][1], u, N[i], N[i + 1]); u += Math.hypot(p2[i + 1][0] - p2[i][0], p2[i + 1][1] - p2[i][1]); }
  }
  c.free = (x, y) => { const i = Math.max(0, Math.min(n, Math.round((x - X0) / sx))), j = Math.max(0, Math.min(n, Math.round((y - Y0) / sy))); return f[j * (n + 1) + i] < 0; };
}

// ---------- 場所と高さ ----------
function p37Cell(w, x, y) { const { xs, ys, NX, NY } = w; let i = 0, j = 0; while (i < NX - 1 && x >= xs[i + 1]) i++; while (j < NY - 1 && y >= ys[j + 1]) j++; return w.cells[j * NX + i]; }
// らせん階段の何段目の角度か（0〜n-1）
const p37Sec = (s, x, y) => { const v = ((Math.atan2(y - s.y, x - s.x) - s.a0) * s.d / 6.283185307) % 1; return Math.min(s.n - 1, ((v < 0 ? v + 1 : v) * s.n) | 0); };
// 足もとの高さ。feet：今の足の高さ（らせん階段は上下に重なるので、届く段だけを見る）
function p37Ground(w, x, y, feet) {
  const c = p37Cell(w, x, y); let g = c.fz; const lim = feet + P37.STEP;
  for (const b of c.boxes) if (x > b[0] && x < b[2] && y > b[1] && y < b[3] && b[4] > g) g = b[4];
  const h = c.hole, s = c.spiral; if (h && !h.up && Math.hypot(x - h.x, y - h.y) < h.r) g = h.bot;
  if (s) { const r = Math.hypot(x - s.x, y - s.y); if (r > s.ri && r < s.ro) for (let k = p37Sec(s, x, y); k < s.K; k += s.n) { const z = s.z + k * s.rise; if (z <= lim && z > g) g = z; } }
  return g;
}
// 体が壁に当たるか（高さは見ない）
function p37Hit(w, x, y, r) {
  const c = p37Cell(w, x, y), T = P37.TH + r, D = [c.x1 - x, x - c.x0, c.y1 - y, y - c.y0];
  for (let s = 0; s < 4; s++) if (D[s] < T) { const g = c.side[s], u = s < 2 ? y : x; if (!g || g.t !== 'gate') return true; const z = Math.max(.32, c.fz + .3), hw = g.k ? g.hw : Math.sqrt(Math.max(0, g.R * g.R - (z - g.zc) ** 2)); if (Math.abs(u - g.uc) > hw - r) return true; }
  for (const q of c.circ) if (Math.hypot(x - q[0], y - q[1]) < q[2] + r) return true;
  for (const q of c.segs) { const dx = q[2] - q[0], dy = q[3] - q[1], t = Math.max(0, Math.min(1, ((x - q[0]) * dx + (y - q[1]) * dy) / (q[5] * q[5]))); if ((x - q[0] - dx * t) ** 2 + (y - q[1] - dy * t) ** 2 < r * r) return true; }
  return false;
}
function p37Blocked(w, x, y) {
  if (p37Hit(w, x, y, .15)) return true; const c = p37Cell(w, x, y), f = w.feet, g = p37Ground(w, x, y, f); if (g > f + P37.STEP) return true;
  if (g < f - .3) return true;                                     // 高い所から落ちない（階段の外側・穴のまん中）
  const s = c.spiral; if (s && s.rise > 0) { const r = Math.hypot(x - s.x, y - s.y); if (r > s.ri && r < s.ro + .1) for (let k = p37Sec(s, x, y); k < s.K; k += s.n) { const z = s.z + k * s.rise; if (z > g + .02 && z - s.th < g + .6) return true; } if (f > c.cz - .55 && r > c.hole.r - .1) return true; }
  if (s && s.rise < 0 && g < c.hole.wl - .4) return true;                    // これより深くは、潜るしかない
  return false;
}

// ---------- 光の下ごしらえ ----------
// w.oc：日の光が、壁や柱にさえぎられずに届くか（0〜255、P37.G ごと） / w.am：まわりの明るさ（P37.AG ごと）
function p37Bake(w) {
  const G = P37.G, OW = Math.ceil(w.xs[10] / G) + 2, OH = Math.ceil(w.MH / G) + 1, oc = new Uint8Array(OW * OH); w.oc = oc; w.OW = OW; w.OH = OH;
  for (const c of w.cells) {
    if (!c.sun) continue; const { dx, dy, aps, src } = c.sun, list = src === c ? [c] : [c, src], S = [], Q = []; for (const q of list) { S.push(...q.segs); Q.push(...q.circ); }
    for (let j = Math.floor(c.y0 / G); j <= c.y1 / G + 1; j++) for (let i = Math.floor(c.x0 / G); i <= c.x1 / G + 1; i++) {
      const x = i * G, y = j * G, a = aps[aps.length - 1], T = ((a.ax ? a.p - y : a.p - x) / (a.ax ? dy : dx)); let ok = T > 0;
      if (ok) for (const q of Q) { const ex = q[0] - x, ey = q[1] - y, t = ex * dx + ey * dy, d = Math.abs(ex * dy - ey * dx); if (t > 0 && d < q[2] && ex * ex + ey * ey > (q[2] - .02) ** 2) { ok = false; break; } }
      if (ok) for (const q of S) { const ex = q[2] - q[0], ey = q[3] - q[1], den = dx * ey - dy * ex; if (Math.abs(den) < 1e-6) continue; const fx = q[0] - x, fy = q[1] - y, t = (fx * ey - fy * ex) / den, v = (fx * dy - fy * dx) / den; if (t > .03 && t < T && v >= 0 && v <= 1) { ok = false; break; } }
      const k = j * OW + i; if (ok && k >= 0 && k < oc.length) oc[k] = 255;
    }
  }
  // まわりの明るさ：窓と日なたから、空いている所を伝わって広がる
  const A = P37.AG, AW = Math.ceil(w.MW / A) + 2, AH = Math.ceil(w.MH / A) + 2, src = new Float32Array(AW * AH), open = new Uint8Array(AW * AH); let am = new Float32Array(AW * AH);
  for (let j = 0; j < AH; j++) for (let i = 0; i < AW; i++) {
    const x = i * A, y = j * A, k = j * AW + i; if (x < w.xs[0] || y < w.ys[0] || x > w.xs[w.NX] || y > w.ys[w.NY]) continue; const c = p37Cell(w, x, y); if (c.kind === 'none' || p37Hit(w, x, y, .02) || c.free && !c.free(x, y)) continue; open[k] = 1;
    if (c.sun) { p37Sun(w, c, x, y); if (psK > .3 && ps1 > .2) src[k] += .085; }
    for (let s = 0; s < 4; s++) { const g = c.side[s]; if (g && g.t === 'win' && c.kind !== 'hall') { const d = Math.hypot(s < 2 ? (s ? x - c.x0 : c.x1 - x) : (s === 3 ? y - c.y0 : c.y1 - y), Math.max(0, Math.abs((s < 2 ? y : x) - g.uc) - g.hw)); src[k] += .2 / (1 + d * d * 2.5); } }
    if (c.kind === 'spiral') src[k] += .05 / (1 + ((x - c.cx) ** 2 + (y - c.cy) ** 2) * .5); if (c.kind === 'pit') src[k] += .035; if (c.kind === 'hall') src[k] += .004 + .3 * Math.pow(Math.max(0, (x - c.x0) / 36), 5);
  }
  for (let n = 0; n < 130; n++) { const b = new Float32Array(AW * AH); for (let j = 1; j < AH - 1; j++) for (let i = 1; i < AW - 1; i++) { const k = j * AW + i; if (!open[k]) continue; let s = 0, m = 0; for (const q of [k - 1, k + 1, k - AW, k + AW]) if (open[q]) { s += am[q]; m++; } b[k] = src[k] + .97 * (m ? (s / m) * .92 + am[k] * .08 : 0) * (m === 4 ? 1 : .97); } am = b; }
  for (let k = 0; k < am.length; k++) if (open[k]) am[k] = .06 + .9 * (1 - Math.exp(-am[k] * 1.9));
  for (let n = 0; n < 3; n++) { const b = am.slice(), o = open.slice(); for (let j = 1; j < AH - 1; j++) for (let i = 1; i < AW - 1; i++) { const k = j * AW + i; if (open[k]) continue; let s = 0, m = 0; for (const q of [k - 1, k + 1, k - AW, k + AW, k - AW - 1, k - AW + 1, k + AW - 1, k + AW + 1]) if (open[q]) { s += am[q]; m++; } if (m) { b[k] = s / m; o[k] = 1; } } am = b; open.set(o); }
  w.am = am; w.AW = AW; w.AH = AH;
}
function p37Amb(w, x, y) { const u = x / P37.AG, v = y / P37.AG, i = u | 0, j = v | 0, p = u - i, q = v - j, k = j * w.AW + i, a = w.am; if (!(k >= 0 && k + w.AW + 1 < a.length)) return 0; return (a[k] * (1 - p) + a[k + 1] * p) * (1 - q) + (a[k + w.AW] * (1 - p) + a[k + w.AW + 1] * p) * q; }
// その場所（上から見た点）で、日が当たる高さの範囲 ps0〜ps1 と、強さ psK
let psK = 0, ps0 = 0, ps1 = 0;
function p37Sun(w, c, x, y) {
  psK = 0; const s = c.sun; if (!s) return;
  const u = x * 10, v = y * 10, i = u | 0, j = v | 0, p = u - i, q = v - j, k = j * w.OW + i, o = w.oc; if (!(o[k] | o[k + 1] | o[k + w.OW] | o[k + w.OW + 1])) return; let m = ((o[k] * (1 - p) + o[k + 1] * p) * (1 - q) + (o[k + w.OW] * (1 - p) + o[k + w.OW + 1] * p) * q) / 255; m = (m - .32) * 2.8; if (!(m > 0)) return; if (m > 1) m = 1;
  let lo = -9, hi = 99;
  for (let n = 0; n < s.aps.length; n++) {
    const a = s.aps[n], D = a.ax ? (a.p - y) / s.dy : (a.p - x) / s.dx, L = (a.ax ? x + s.dx * D : y + s.dy * D) - a.uc, dz = D * s.tan; if (D < -.2) return;
    if (a.k === 0) { const h = a.R * a.R - L * L; if (h <= 0) return; const e = Math.sqrt(h); if (a.zc - e - dz > lo) lo = a.zc - e - dz; if (a.zc + e - dz < hi) hi = a.zc + e - dz; }
    else { const e = (a.hw - Math.abs(L)) * 16; if (e <= 0) return; if (e < 1) m *= e; if (a.z0 - dz > lo) lo = a.z0 - dz; if (a.z1 - dz < hi) hi = a.z1 - dz; }
  }
  if (hi <= lo + .1) return; psK = m; ps0 = lo; ps1 = hi;
}
