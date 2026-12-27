// ---------- Level 9（The Darkened Suburbs：暗闇の郊外）の地形 ----------
// ・果てが無いので、町を 28 マス四方の「区画」に分けて、歩きながら作る（座標はずっと先まで使える）
//   区画の中心どうしを道がつなぐ。辺の開き方で、直線・曲がり角・三叉路・十字路・袋小路・道の無い野原になる
// ・離れた区画は捨てる。戻っても同じ町にはならない。見ていないすきに、後ろの家も建て替わる
// ・明るさは区画を作るときに焼き込む（街灯は一本ずつ形も色も違う）。家の中は、近づいたときに作る
// ・家は「自分の座標」で組み立ててから回して置く：x が間口、y が奥行き（-y が道の側）
const L9 = { S: 28, RES: 4, RW: 1.35, C0: 200, H1: 1.05 };   // 区画の大きさ / 1 マスの標本数 / 道の半分の幅 / 最初の区画の番号 / 1 階の高さ
const L9_DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const L9_LAMP_R = 12;                                        // 街灯の届く距離

function l9Hash(...a) { let h = 2166136261; for (const v of a) { h = Math.imul(h ^ (v | 0), 16777619); h ^= h >>> 13; h = Math.imul(h, 1540483477); h ^= h >>> 15; } return (h >>> 0) / 4294967296; }

// ================= 町の道すじ =================
function l9Edge(w, cx, cy, d) {
  const v = d === 0 || d === 2, ex = d === 0 ? cx + 1 : cx, ey = d === 1 ? cy + 1 : cy, key = (v ? 'v' : 'h') + ex + ',' + ey;
  let e = w.edges.get(key);
  if (!e) {
    const h = k => l9Hash(w.seed, w.fixed ? 0 : w.epoch, v ? 1 : 2, ex, ey, k);
    e = { open: h(1) < .74, flow: h(2) < .5, v, ex, ey };
    if (cy === L9.C0 && (ex === L9.C0 || ex === L9.C0 + 1) && v) { e.open = true; e.flow = true; }   // 最初の区画には必ず道がある
    w.edges.set(key, e);
  }
  return e;
}
const l9Open = (w, cx, cy) => [0, 1, 2, 3].map(d => l9Edge(w, cx, cy, d).open);

// 道：まっすぐ（seg）か、四分の一の円（arc）
function l9PathDist(p, x, y) {
  if (p.arc) {
    const dx = x - p.cx, dy = y - p.cy;
    if (dx * p.sx >= 0 && dy * p.sy >= 0) return Math.abs(Math.hypot(dx, dy) - p.r);
    return Math.min(Math.hypot(dx - p.sx * p.r, dy), Math.hypot(dx, dy - p.sy * p.r));
  }
  const dx = p.x1 - p.x0, dy = p.y1 - p.y0, t = Math.max(0, Math.min(1, ((x - p.x0) * dx + (y - p.y0) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - p.x0 - dx * t, y - p.y0 - dy * t);
}
function l9PathAt(p, s) {                                    // 道に沿って s 進んだ所と、その向き
  if (p.arc) { const k = s / p.len, a = p.a0 + (p.a1 - p.a0) * k, q = Math.sign(p.a1 - p.a0); return { x: p.cx + Math.cos(a) * p.r, y: p.cy + Math.sin(a) * p.r, tx: -Math.sin(a) * q, ty: Math.cos(a) * q }; }
  const tx = (p.x1 - p.x0) / p.len, ty = (p.y1 - p.y0) / p.len;
  return { x: p.x0 + tx * s, y: p.y0 + ty * s, tx, ty };
}
function l9Layout(w, cx, cy) {
  const { S, RW } = L9, ox = cx * S, oy = cy * S, mx = ox + S / 2, my = oy + S / 2, H = S / 2;
  const open = l9Open(w, cx, cy), on = [0, 1, 2, 3].filter(d => open[d]);
  const R = mulberry32((l9Hash(w.seed, w.fixed ? 0 : ++w.epoch, cx, cy, 77) * 1e9) | 0);
  const c = { cx, cy, ox, oy, open, paths: [], lamps: [], round: null, sign: null, seed: (R() * 1e9) | 0, roll: 0, ready: false };
  const end = d => [mx + L9_DIR[d][0] * H, my + L9_DIR[d][1] * H];
  const seg = (a, b, d0, d1) => c.paths.push({ x0: a[0], y0: a[1], x1: b[0], y1: b[1], len: Math.hypot(b[0] - a[0], b[1] - a[1]), d0, d1 });
  if (on.length === 1) { seg(end(on[0]), [mx, my], on[0], -1); c.round = { x: mx, y: my, r: 2.7 }; }
  else if (on.length === 2 && (on[0] + 2) % 4 !== on[1]) {
    const A = L9_DIR[on[0]], B = L9_DIR[on[1]], sx = -(A[0] + B[0]), sy = -(A[1] + B[1]), ccx = mx - sx * H, ccy = my - sy * H;
    const at = d => { const e = end(d); return Math.atan2(e[1] - ccy, e[0] - ccx); };
    let a0 = at(on[0]), a1 = at(on[1]); if (a1 - a0 > Math.PI) a1 -= 2 * Math.PI; if (a0 - a1 > Math.PI) a1 += 2 * Math.PI;
    c.paths.push({ arc: true, cx: ccx, cy: ccy, sx, sy, r: H, a0, a1, len: H * Math.PI / 2, d0: on[0], d1: on[1] });
  } else for (const d of [0, 1]) {
    if (open[d] && open[d + 2]) seg(end(d + 2), end(d), d + 2, d);
    else if (open[d] || open[d + 2]) { const q = open[d] ? d : d + 2; seg([mx, my], end(q), -1, q); }
  }
  // ---- 街灯：道の両側に互い違い。形も色も、そろっていない ----
  const kinds = [[1, .56, .2], [1, .6, .24], [.34, 1, .66], [.3, .95, .8], [.82, .95, 1], [1, .82, .56]];
  let side = R() < .5 ? 1 : -1;
  const lampAt = (x, y, nx, ny) => c.lamps.push({ x: x - nx * .35, y: y - ny * .35, z: 1.95 + R() * .5, px: x, py: y, nx, ny, kind: (R() * 4) | 0, col: kinds[(R() * kinds.length) | 0], pow: 4 + R() * 1.8 });
  for (const p of c.paths) for (let s = 3.4 + R() * 2; s < p.len - 1; s += 8.4 + R() * 1.6) {
    const q = l9PathAt(p, s), x = q.x - q.ty * side * (RW + .34), y = q.y + q.tx * side * (RW + .34);
    if (l9Rd(c, x, y) > RW + .2) { lampAt(x, y, -q.ty * side, q.tx * side); side = -side; }
  }
  if (c.round) { const d = L9_DIR[(on[0] + 2) % 4]; lampAt(mx + d[0] * 3.05, my + d[1] * 3.05, d[0], d[1]); }
  // ---- 矢印の標識：先が続いている道だけを指す（flow で一方向にそろえ、二つの矢印が向き合わないようにする） ----
  const outs = on.filter(d => { const e = l9Edge(w, cx, cy, d); return (d < 2) === e.flow && l9Open(w, cx + L9_DIR[d][0], cy + L9_DIR[d][1]).filter(Boolean).length >= 2; });
  if (on.length >= 2 && outs.length) {
    const d = outs[(R() * outs.length) | 0], p = c.paths.find(q => q.d0 === d || q.d1 === d), back = p.d0 === d;
    const s = Math.min(p.len - 3, 8.5), q = l9PathAt(p, back ? s : p.len - s), k = back ? -1 : 1, tx = q.tx * k, ty = q.ty * k;
    c.sign = { d, x: q.x - ty * (RW + .45), y: q.y + tx * (RW + .45), tx, ty, rx: q.x + ty * .5, ry: q.y - tx * .5 };
  }
  return c;
}
// 区画の中の道までの距離
function l9Rd(c, x, y) {
  let d = 99;
  for (const p of c.paths) { const q = l9PathDist(p, x, y); if (q < d) d = q; }
  if (c.round) d = Math.min(d, Math.max(0, Math.hypot(x - c.round.x, y - c.round.y) - c.round.r + L9.RW));
  return d;
}

// ================= 光 =================
// 線分が箱（家）を横切るか。どちらも家の座標で
function l9SegBox(x0, y0, z0, x1, y1, z1, a, b, H) {
  let t0 = 0, t1 = 1;
  for (const [p, d, lo, hi] of [[x0, x1 - x0, -a, a], [y0, y1 - y0, -b, b], [z0, z1 - z0, -1, H]]) {
    if (Math.abs(d) < 1e-9) { if (p < lo || p > hi) return false; continue; }
    let u = (lo - p) / d, v = (hi - p) / d; if (u > v) { const t = u; u = v; v = t; }
    if (u > t0) t0 = u; if (v < t1) t1 = v; if (t0 >= t1) return false;
  }
  return true;
}
const l9Loc = (h, x, y) => { const dx = x - h.x, dy = y - h.y; return [dx * h.c + dy * h.s, -dx * h.s + dy * h.c]; };
const l9Out = [0, 0, 0];
// 点 (x,y,z)・面の向き n の明るさを l9Out に入れる。occ：光をさえぎる家 / self：自分の家（外壁は面の向きで足りるので除く）
function l9Light(x, y, z, nx, ny, nz, lamps, occ, self) {
  let r = .13 + .05 * nz, g = .165 + .06 * nz, b = .175 + .06 * nz;
  for (const l of lamps) {
    const dx = l.x - x, dy = l.y - y, dz = l.z - z, d2 = dx * dx + dy * dy + dz * dz;
    if (d2 > L9_LAMP_R * L9_LAMP_R) continue;
    const d = Math.sqrt(d2) + .01, nl = ((dx * nx + dy * ny + dz * nz) / d + .12) / 1.12;
    if (nl <= 0) continue;
    let hid = false;
    for (const h of occ) {
      if (h === self) continue;
      const hx = h.x - x, hy = h.y - y, q = Math.max(0, Math.min(1, (hx * dx + hy * dy) / (dx * dx + dy * dy + .001))), ex = hx - dx * q, ey = hy - dy * q;
      if (ex * ex + ey * ey > h.rad * h.rad) continue;
      const a = l9Loc(h, x, y), e = l9Loc(h, l.x, l.y);
      if (l9SegBox(a[0], a[1], z, e[0], e[1], l.z, h.hw, h.hd, h.H) || (h.gar && l9SegBox(a[0] - h.gar.x, a[1] - h.gar.y, z, e[0] - h.gar.x, e[1] - h.gar.y, l.z, h.gar.hw, h.gar.hd, L9.H1 + .3))) { hid = true; break; }
    }
    if (hid) continue;
    const f = 1 - d2 / (L9_LAMP_R * L9_LAMP_R); let k = l.pow * nl * f * f / (1 + d2 * .15); k /= 1 + k * .3;   // 近くで白く飛ばないように
    r += l.col[0] * k; g += l.col[1] * k; b += l.col[2] * k;
  }
  l9Out[0] = r; l9Out[1] = g; l9Out[2] = b;
}
// 家の中：窓と開いた戸口を通ってくる街灯の光だけが届く
function l9LightIn(h, x, y, z, nx, ny, nz, lamps) {
  let r = .15, g = .17, b = .185;
  const a = l9Loc(h, x, y), W0 = h.hw - .05, D0 = h.hd - .05;
  for (const l of lamps) {
    const dx = l.x - x, dy = l.y - y, dz = l.z - z, d2 = dx * dx + dy * dy + dz * dz;
    if (d2 > 200) continue;
    const d = Math.sqrt(d2), nl = ((dx * nx + dy * ny + dz * nz) / d + .1) / 1.1;
    if (nl <= 0) continue;
    const e = l9Loc(h, l.x, l.y), vx = e[0] - a[0], vy = e[1] - a[1];
    const tx = vx > 0 ? (W0 - a[0]) / vx : vx < 0 ? (-W0 - a[0]) / vx : 9, ty = vy > 0 ? (D0 - a[1]) / vy : vy < 0 ? (-D0 - a[1]) / vy : 9;
    const t = Math.min(tx, ty); if (t > 1) continue;
    const side = tx < ty ? (vx > 0 ? 'R' : 'L') : (vy > 0 ? 'B' : 'F'), al = tx < ty ? a[1] + vy * t : a[0] + vx * t, hz = z + dz * t;
    const o = h.holes.find(o => o.side === side && Math.abs(al - o.a) < o.w / 2 && hz > o.z0 && hz < o.z1 && (!o.door || h.doorOpen));
    if (!o) continue;
    if (h.parts.some(p => { const q = p.v ? vx : vy, s = p.v ? (p.at - a[0]) / q : (p.at - a[1]) / q; if (!(s > .01 && s < t)) return false; const m = p.v ? a[1] + vy * s : a[0] + vx * s; return m > p.a0 && m < p.a1 && !(Math.abs(m - p.gap) < .27 && z + dz * s < .84); })) continue;
    const k = l.pow * nl * 1.5 / (1 + d2 * .11);
    r += l.col[0] * k; g += l.col[1] * k; b += l.col[2] * k;
  }
  l9Out[0] = r; l9Out[1] = g; l9Out[2] = b;
}

// ================= 面を組み立てる道具 =================
// 面：{ P:[x,y,z]x4, U:[u,v]x4, L:[r,g,b]x4（焼いた光）, n, tex, col, two（裏も見える）, emit }
function l9Builder(o, light) {
  const Q = [], solids = [];
  const wp = (x, y) => [o.x + x * o.c - y * o.s, o.y + x * o.s + y * o.c];
  const quad = (p, uv, n, tex, opt = {}) => {
    const nx = n[0] * o.c - n[1] * o.s, ny = n[0] * o.s + n[1] * o.c, P = [], L = [];
    for (let k = 0; k < 4; k++) {
      const q = wp(p[k][0], p[k][1]); P.push(q[0], q[1], p[k][2]);
      if (opt.emit) { L.push(opt.emit[0], opt.emit[1], opt.emit[2]); continue; }
      light(q[0] + nx * .04, q[1] + ny * .04, p[k][2] + n[2] * .04, nx, ny, n[2]); L.push(l9Out[0], l9Out[1], l9Out[2]);
    }
    const c = opt.col || [200, 200, 200];
    const q = { P, U: uv, L, nx, ny, nz: n[2], tex, cr: c[0] / 200, cg: c[1] / 200, cb: c[2] / 200, two: !!opt.two };
    Q.push(q); return q;
  };
  // まっすぐな壁。holes：[{ a, w, z0, z1 }]（a は壁に沿った位置）。fit：絵を 1 枚で貼る
  const wall = (v, at, a0, a1, z0, z1, n, tex, opt = {}) => {
    const holes = (opt.holes || []).map(h => [h.a - h.w / 2, h.a + h.w / 2, h.z0, h.z1]), step = opt.step || 1;
    const cuts = [a0, a1]; for (const h of holes) cuts.push(h[0], h[1]);
    const s = cuts.filter(c => c >= a0 && c <= a1).sort((x, y) => x - y), put = (p, q, za, zb) => {
      if (zb - za < .004) return;
      const pt = (a, z) => v ? [at, a, z] : [a, at, z];
      const uv = opt.fit ? [(p - a0) / (a1 - a0) * .999, (z1 - zb) / (z1 - z0) * .999, (q - a0) / (a1 - a0) * .999, 0, 0, (z1 - za) / (z1 - z0) * .999] : [p, -zb, q, 0, 0, -za];
      if (opt.fit && opt.flip) { uv[0] = .999 - uv[0]; uv[2] = .999 - uv[2]; }
      quad([pt(p, zb), pt(q, zb), pt(q, za), pt(p, za)], [uv[0], uv[1], uv[2], uv[1], uv[2], uv[5], uv[0], uv[5]], n, tex, opt);
    };
    for (let i = 0; i + 1 < s.length; i++) {
      if (s[i + 1] - s[i] < .005) continue;
      const m = (s[i] + s[i + 1]) / 2, h = holes.find(q => m > q[0] && m < q[1]), k = Math.max(1, Math.ceil((s[i + 1] - s[i]) / step));
      for (let j = 0; j < k; j++) {
        const p = s[i] + (s[i + 1] - s[i]) * j / k, q = s[i] + (s[i + 1] - s[i]) * (j + 1) / k;
        if (h) { put(p, q, z0, h[2]); put(p, q, h[3], z1); }
        else if (opt.zs) { let z = z0; for (const c of [...opt.zs, z1]) { put(p, q, z, c); z = c; } }
        else put(p, q, z0, z1);
      }
    }
  };
  const flat = (x0, y0, x1, y1, z, up, tex, opt = {}) => { const s = opt.fit ? null : 1, U = s ? [x0, y0, x1, y0, x1, y1, x0, y1] : [0, 0, .999, 0, .999, .999, 0, .999]; return quad([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], U, [0, 0, up], tex, opt); };
  const box = (x0, y0, x1, y1, z0, z1, tex, opt = {}) => {
    wall(false, y0, x0, x1, z0, z1, [0, -1, 0], tex, { step: 9, ...opt }); wall(false, y1, x0, x1, z0, z1, [0, 1, 0], tex, { step: 9, ...opt });
    wall(true, x0, y0, y1, z0, z1, [-1, 0, 0], tex, { step: 9, ...opt }); wall(true, x1, y0, y1, z0, z1, [1, 0, 0], tex, { step: 9, ...opt });
    if (z1 < .99 || z1 > 1.1) flat(x0, y0, x1, y1, z1, 1, tex, { ...opt, fit: false });
    if (z0 > .3) flat(x0, y0, x1, y1, z0, -1, tex, { ...opt, fit: false });
    if (opt.solid) solids.push([x0, y0, x1, y1]);
  };
  return { Q, solids, quad, wall, flat, box, wp };
}

// ================= 家 =================
const L9_SIDING = [[206, 204, 196], [150, 168, 176], [176, 160, 130], [128, 146, 122], [190, 176, 150], [120, 126, 138], [186, 150, 140]];
const L9_ROOF = [[120, 112, 106], [96, 104, 116], [140, 100, 84], [104, 116, 100]];
function l9House(R, x, y, nx, ny) {
  // -y が道の側になるように回す（家の +y ＝ 道から離れる向き n）
  const h = { x, y, c: ny, s: -nx, hw: 2.55 + R() * .6, hd: 1.95 + R() * .4, floors: R() < .62 ? 2 : 1, seed: (R() * 1e9) | 0, near: null, doorOpen: false, doorT: 0 };
  h.H = L9.H1 * h.floors;
  h.flip = R() < .5 ? 1 : -1;                                 // 居間のある側（1：右）
  h.wallTex = L9T[R() < .62 ? 'siding' : R() < .5 ? 'brick' : 'stucco'];
  h.col = h.wallTex === L9T.brick ? [[200, 200, 200], [170, 160, 160], [210, 190, 170]][(R() * 3) | 0] : L9_SIDING[(R() * L9_SIDING.length) | 0];
  h.roofCol = L9_ROOF[(R() * L9_ROOF.length) | 0];
  h.roof = R() < .45 ? 'x' : R() < .55 ? 'y' : 'hip';
  h.rise = (h.roof === 'y' ? h.hw : h.hd) * (.42 + R() * .4);
  h.glass = L9T['glass' + ((R() * 4) | 0)]; h.door = L9T['door' + ((R() * 4) | 0)];
  h.porch = R() < .6; h.chim = R() < .5 ? h.flip : 0; h.wing = h.floors === 2 && h.roof !== 'y' && R() < .6;
  h.gar = R() < .6 ? { x: -h.flip * (h.hw + 1.05), y: -h.hd + 1.45, hw: 1.05, hd: 1.3 } : null;
  h.rad = Math.hypot(h.hw + (h.gar ? 2.1 : 0), h.hd) + .1;
  // 間取り：居間（通りから入ってすぐ）と、反対側に台所（表）と寝室（奥）
  const px = -h.flip * (.15 + R() * .25), py = -.1 + R() * .3, I = .1;
  h.px = px;
  h.parts = [
    { v: true, at: px, a0: -h.hd, a1: h.hd, gap: 0 },
    { v: false, at: py, a0: h.flip > 0 ? -h.hw : px, a1: h.flip > 0 ? px : h.hw, gap: 99 },
  ];
  // 台所と寝室へは、それぞれ居間から入る（仕切りの戸口は 2 か所）
  h.gaps = [(-h.hd + py) / 2, (h.hd + py) / 2 + .1];
  h.parts = [{ v: true, at: px, a0: -h.hd, a1: py, gap: h.gaps[0] }, { v: true, at: px, a0: py, a1: h.hd, gap: h.gaps[1] }, h.parts[1]];
  h.py = py;
  const f = h.flip, liv = f * (h.hw + f * px) / 2 + 0, lx = (px + f * h.hw) / 2, kx = (px - f * h.hw) / 2, ww = .72 + R() * .25;
  h.doorX = px + f * (.62 + R() * .2);
  const wz = [.34, .84];
  h.holes = [
    { side: 'F', a: h.doorX, w: .54, z0: 0, z1: .84, door: true },
    { side: 'F', a: h.doorX + f * (.27 + (f * h.hw - h.doorX) * f * .5 + .08), w: Math.min(1.1, ww + .15), z0: .3, z1: .84 },
    { side: 'F', a: kx, w: ww * .9, z0: .44, z1: .84 },
    { side: 'B', a: kx, w: ww, z0: wz[0], z1: wz[1] },
    { side: f > 0 ? 'R' : 'L', a: -.55, w: ww, z0: wz[0], z1: wz[1] },
  ];
  if (h.floors === 1) h.holes.push({ side: 'B', a: lx, w: ww, z0: wz[0], z1: wz[1] });
  if (!h.gar) h.holes.push({ side: f > 0 ? 'L' : 'R', a: (py + h.hd) / 2, w: ww * .9, z0: wz[0], z1: wz[1] });
  return h;
}
// 外側。near なら 1 階の窓と戸口に本当の穴を開ける
function l9HouseOut(h, B, near) {
  const { hw, hd, H } = h, H1 = L9.H1, T = L9T.trim, W = { col: h.col, step: 1.3 }, sides = { F: [false, -hd, -hw, hw, [0, -1, 0]], B: [false, hd, -hw, hw, [0, 1, 0]], L: [true, -hw, -hd, hd, [-1, 0, 0]], R: [true, hw, -hd, hd, [1, 0, 0]] };
  for (const k in sides) {
    const [v, at, a0, a1, n] = sides[k], sg = n[0] + n[1], hs = h.holes.filter(o => o.side === k);
    B.wall(v, at, a0, a1, 0, H1, n, h.wallTex, { ...W, holes: near ? hs : [] });
    if (h.floors > 1) B.wall(v, at, a0, a1, H1, H, n, h.wallTex, W);
    const out = d => at + sg * d;
    for (const o of hs) {
      if (o.door) { if (!near) B.wall(v, out(.012), o.a - o.w / 2, o.a + o.w / 2, 0, o.z1, n, h.door, { fit: true }); }
      else if (!near) B.wall(v, out(.012), o.a - o.w / 2, o.a + o.w / 2, o.z0, o.z1, n, h.glass, { fit: true });
      // 枠
      const e = .055, a = o.a - o.w / 2, b = o.a + o.w / 2, q = { step: 9 };
      B.wall(v, out(.02), a - e, a, o.z0, o.z1 + e, n, T, q); B.wall(v, out(.02), b, b + e, o.z0, o.z1 + e, n, T, q);
      B.wall(v, out(.02), a, b, o.z1, o.z1 + e, n, T, q); if (!o.door) B.wall(v, out(.03), a - e, b + e, o.z0 - .05, o.z0, n, T, q);
    }
    // 2 階の窓
    if (h.floors > 1) {
      const n2 = v ? 1 : 3;
      for (let i = 0; i < n2; i++) { const a = a0 + (a1 - a0) * (i + .5) / n2; B.wall(v, out(.02), a - .4, a + .4, H1 + .28, H1 + .88, n, T, { step: 9 }); B.wall(v, out(.03), a - .36, a + .36, H1 + .32, H1 + .85, n, h.glass, { fit: true }); }
    }
  }
  for (const [x, y] of [[-hw, -hd], [hw, -hd], [-hw, hd], [hw, hd]]) B.box(x - .035, y - .035, x + .035, y + .035, 0, H, T);   // 角の見切り
  l9Roof(h, B, 0, 0, hw, hd, H, h.rise, h.roof);
  // 正面に張り出した切妻
  if (h.wing) {
    const x = -h.flip * hw * .42, w2 = hw * .5, y0 = -hd - .28;
    B.wall(false, y0, x - w2, x + w2, H1, H, [0, -1, 0], h.wallTex, W); B.wall(true, x - w2, y0, -hd, H1, H, [-1, 0, 0], h.wallTex, W); B.wall(true, x + w2, y0, -hd, H1, H, [1, 0, 0], h.wallTex, W); B.flat(x - w2, y0, x + w2, -hd, H1, -1, T);
    B.wall(false, y0 - .02, x - .5, x + .5, H1 + .22, H1 + .9, [0, -1, 0], T, { step: 9 }); B.wall(false, y0 - .03, x - .45, x + .45, H1 + .26, H1 + .86, [0, -1, 0], L9T.glass0, { fit: true });
    l9Roof(h, B, x, (y0 + 0) / 2, w2, -y0 / 2, H, w2 * .75, 'y');
  }
  if (h.chim) B.box(h.chim * hw - .22, .3, h.chim * hw + .22, .85, 0, H + h.rise * .7 + .5, L9T.brick);
  // 玄関ポーチ
  const dx = h.doorX;
  B.box(dx - .55, -hd - .55, dx + .55, -hd, 0, .035, L9T.conc);
  if (h.porch) {
    B.box(dx - .75, -hd - .85, dx + .75, -hd, .97, 1.03, T);
    for (const s of [-.68, .68]) B.box(dx + s - .035, -hd - .82, dx + s + .035, -hd - .75, 0, .97, T, { solid: true });
  }
  if (h.gar) {
    const g = h.gar, x0 = g.x - g.hw, x1 = g.x + g.hw, y0 = g.y - g.hd, y1 = g.y + g.hd;
    B.wall(false, y0, x0, x1, 0, H1, [0, -1, 0], h.wallTex, W); B.wall(false, y1, x0, x1, 0, H1, [0, 1, 0], h.wallTex, W);
    if (h.flip > 0) B.wall(true, x0, y0, y1, 0, H1, [-1, 0, 0], h.wallTex, W); else B.wall(true, x1, y0, y1, 0, H1, [1, 0, 0], h.wallTex, W);
    B.wall(false, y0 - .015, g.x - .82, g.x + .82, 0, .85, [0, -1, 0], L9T.garage, { fit: true, step: .9 });
    B.wall(false, y0 - .01, g.x - .88, g.x + .88, 0, .9, [0, -1, 0], T, { step: 9 });
    l9Roof(h, B, g.x, g.y, g.hw, g.hd, H1, .55, 'y');
  }
}
function l9Roof(h, B, x, y, a, b, H, rise, kind) {
  const o = .2, T = L9T.shingle, opt = { col: h.roofCol, two: true }, tr = L9T.trim, q2 = { step: 2, two: true };
  if (kind === 'x' || kind === 'y') {
    const sp = kind === 'x' ? b : a, ln = (kind === 'x' ? a : b) + o, e = o * rise / sp, sl = Math.hypot(sp + o, rise + e), k = Math.hypot(rise, sp), P = (u, v, z) => kind === 'x' ? [x + u, y + v, z] : [x + v, y + u, z];
    for (const s of [-1, 1]) {
      const n = kind === 'x' ? [0, s * rise / k, sp / k] : [s * rise / k, 0, sp / k], ed = s * (sp + o);
      B.quad([P(-ln, ed, H - e), P(ln, ed, H - e), P(ln, 0, H + rise), P(-ln, 0, H + rise)], [-ln, sl, ln, sl, ln, 0, -ln, 0], n, T, opt);
      const m = kind === 'x' ? [0, s, 0] : [s, 0, 0];                       // 軒先の白い板
      B.quad([P(-ln, ed, H - e + .03), P(ln, ed, H - e + .03), P(ln, ed, H - e - .05), P(-ln, ed, H - e - .05)], [0, 0, 1, 0, 1, .1, 0, .1], m, tr, q2);
      const g = kind === 'x' ? [s, 0, 0] : [0, s, 0], L = s * (kind === 'x' ? a : b);   // 妻壁と、その縁の板
      B.quad([P(L, -sp, H), P(L, sp, H), P(L, 0, H + rise), P(L, 0, H + rise)], [-sp, 0, sp, 0, 0, -rise, 0, -rise], g, h.wallTex, { col: h.col });
      for (const t of [-1, 1]) B.quad([P(s * ln, t * (sp + o), H - e + .02), P(s * ln, 0, H + rise + .02), P(s * ln, 0, H + rise - .09), P(s * ln, t * (sp + o), H - e - .08)], [0, 0, 1, 0, 1, .1, 0, .1], g, tr, { two: true });
    }
  } else {                                                    // 寄棟
    const r = Math.max(.1, a - b), e = o * rise / b, k = Math.hypot(rise, b), X = a + o, Y = b + o, z0 = H - e, z1 = H + rise, sl = Math.hypot(Y, rise);
    for (const s of [-1, 1]) {
      B.quad([[x - X, y + s * Y, z0], [x + X, y + s * Y, z0], [x + r, y, z1], [x - r, y, z1]], [-X, sl, X, sl, r, 0, -r, 0], [0, s * rise / k, b / k], T, opt);
      B.quad([[x + s * X, y - Y, z0], [x + s * X, y + Y, z0], [x + s * r, y, z1], [x + s * r, y, z1]], [-Y, sl, Y, sl, 0, 0, 0, 0], [s * rise / k, 0, b / k], T, opt);
      B.wall(false, y + s * Y, x - X, x + X, z0 - .06, z0 + .02, [0, s, 0], tr, q2); B.wall(true, x + s * X, y - Y, y + Y, z0 - .06, z0 + .02, [s, 0, 0], tr, q2);
    }
  }
}
// 近づいたときに作る：穴の開いた外壁と、家の中
function l9HouseNear(w, h) {
  const lamps = l9Lamps(w, h.x, h.y, 14), R = mulberry32(h.seed), occ = l9Near(w, h.x, h.y).flatMap(c => c.houses || []);
  const O = l9Builder(h, (x, y, z, nx, ny, nz) => l9Light(x, y, z, nx, ny, nz, lamps, occ, h));
  l9HouseOut(h, O, true);
  const B = l9Builder(h, (x, y, z, nx, ny, nz) => l9LightIn(h, x, y, z, nx, ny, nz, lamps));
  const { hw, hd, px, py, flip: f } = h, I = .1, C = .985, T = L9T.trim, X0 = -hw + I, X1 = hw - I, Y0 = -hd + I, Y1 = hd - I;
  const wallK = [L9T.plaster, L9T.paper, L9T.paper2][(R() * 3) | 0], wallL = [L9T.plaster, L9T.paper, L9T.paper2][(R() * 3) | 0], isLiv = x => (x - px) * f > 0;
  // 床：細かく分けて、窓からの光が落ちるようにする
  const st = .42;
  for (let x = X0; x < X1 - .01; x += st) for (let y = Y0; y < Y1 - .01; y += st) {
    const mx = x + st / 2, my = y + st / 2;
    B.flat(x, y, Math.min(X1, x + st), Math.min(Y1, y + st), .02, 1, isLiv(mx) ? L9T.boards : my < py ? L9T.tile : L9T.boards, isLiv(mx) ? {} : my < py ? {} : { col: [150, 160, 180] });
  }
  B.flat(X0, Y0, X1, Y1, C, -1, L9T.plaster, { col: [190, 190, 186] });
  // 外壁の内側
  const zs = [.36, .7], sides = [['F', false, Y0, X0, X1, [0, 1, 0]], ['B', false, Y1, X0, X1, [0, -1, 0]], ['L', true, X0, Y0, Y1, [1, 0, 0]], ['R', true, X1, Y0, Y1, [-1, 0, 0]]];
  for (const [k, v, at, a0, a1, n] of sides) {
    const hs = h.holes.filter(o => o.side === k), cut = v ? py : px;
    for (const [p, q] of [[a0, cut], [cut, a1]]) { const m = (p + q) / 2, liv = v ? (at - px) * f > 0 : isLiv(m); B.wall(v, at, p, q, 0, C, n, liv ? wallL : wallK, { holes: hs, step: .55, zs }); }
    const sg = -(n[0] + n[1]), ext = at + sg * I, lo = Math.min(at, ext), hi = Math.max(at, ext);
    for (const o of hs) {                                     // 窓枠の厚み・桟
      const a = o.a - o.w / 2, b = o.a + o.w / 2, N = (x, y) => v ? [y, x, 0] : [x, y, 0], q = { step: 9 };
      B.wall(!v, a, lo, hi, o.z0, o.z1, N(1, 0), T, q); B.wall(!v, b, lo, hi, o.z0, o.z1, N(-1, 0), T, q);
      if (v) { B.flat(lo, a, hi, b, o.z1, -1, T); if (!o.door) B.flat(lo, a, hi, b, o.z0, 1, T); } else { B.flat(a, lo, b, hi, o.z1, -1, T); if (!o.door) B.flat(a, lo, b, hi, o.z0, 1, T); }
      if (!o.door) {
        const m = (lo + hi) / 2, zc = (o.z0 + o.z1) / 2, bar = (p0, p1, z0, z1) => B.wall(v, m, p0, p1, z0, z1, n, T, { step: 9, two: true });
        bar(a, b, zc - .012, zc + .012); if (o.w > .6) bar(o.a - .012, o.a + .012, o.z0, o.z1); bar(a, b, o.z0, o.z0 + .025); bar(a, b, o.z1 - .025, o.z1); bar(a, a + .02, o.z0, o.z1); bar(b - .02, b, o.z0, o.z1);
      }
      // 当たり判定：窓は通れない。戸口だけ空ける
    }
    let p = a0 - I; const S = (p, q) => q > p && B.solids.push(v ? [lo, p, hi, q] : [p, lo, q, hi]);
    for (const o of hs.filter(o => o.door)) { S(p, o.a - o.w / 2); p = o.a + o.w / 2; }
    S(p, a1 + I);
  }
  // 仕切り
  for (const p of h.parts) {
    const t = .045, hole = p.gap < 50 ? [{ a: p.gap, w: .54, z0: 0, z1: .84 }] : [], a0 = Math.max(p.a0, p.v ? Y0 : X0), a1 = Math.min(p.a1, p.v ? Y1 : X1);
    for (const s of [-1, 1]) {
      const n = p.v ? [s, 0, 0] : [0, s, 0], liv = p.v && s * f > 0;
      B.wall(p.v, p.at + s * t, a0, a1, 0, C, n, liv ? wallL : wallK, { holes: hole, step: .7, zs });
      for (const o of hole) { const e = .04, at = p.at + s * (t + .008), q = { step: 9 }; B.wall(p.v, at, o.a - .27 - e, o.a - .27, 0, .88, n, T, q); B.wall(p.v, at, o.a + .27, o.a + .27 + e, 0, .88, n, T, q); B.wall(p.v, at, o.a - .27, o.a + .27, .84, .88, n, T, q); }
    }
    for (const o of hole) { B.wall(!p.v, o.a - .27, p.at - t, p.at + t, 0, .84, [0, 1, 0], T, { step: 9 }); B.wall(!p.v, o.a + .27, p.at - t, p.at + t, 0, .84, [0, -1, 0], T, { step: 9 }); }
    const S = (p0, p1) => p1 > p0 && B.solids.push(p.v ? [p.at - t, p0, p.at + t, p1] : [p0, p.at - t, p1, p.at + t]);
    if (hole.length) { S(a0, p.gap - .27); S(p.gap + .27, a1); } else S(a0, a1);
  }
  // ---- 家具 ----（u：居間の仕切りから外へ向かう距離、k：台所・寝室の側）
  const uses = [], wood = L9T.wood, cl = L9T.cloth, use = (x, y, id, o = {}) => { const q = B.wp(x, y); uses.push({ x: q[0], y: q[1], w: .3, h: .3, tex: l61Smoke[0], hidden: true, r: 0, use: id, house: h, ...o }); };
  const bx = (x, y, wx, wy, z0, z1, tex, o) => B.box(x - wx / 2, y - wy / 2, x + wx / 2, y + wy / 2, z0, z1, tex, o);
  const livX = (px + f * (hw - I)) / 2, outX = f * (hw - I), kitX = -f * (hw - I);
  // 居間：ソファ・低い机・映らないテレビ・敷物
  const sc = [[130, 90, 80], [96, 116, 124], [140, 128, 90], [110, 100, 120]][(R() * 4) | 0], sx = outX - f * .38, sy = .1 + R() * .2;
  bx(sx, sy, .62, 1.5, 0, .2, cl, { col: sc, solid: true }); bx(outX - f * .12, sy, .2, 1.5, .2, .42, cl, { col: sc }); for (const s of [-1, 1]) bx(sx, sy + s * .68, .6, .16, .2, .3, cl, { col: sc });
  B.flat(sx - f * 1.35 - .5, sy - .8, sx - f * 1.35 + .5, sy + .8, .024, 1, L9T.rug, { fit: true });
  bx(sx - f * .85, sy, .36, .8, .15, .18, wood, { solid: true }); for (const a of [-1, 1]) for (const b of [-1, 1]) bx(sx - f * .85 + a * .15, sy + b * .36, .03, .03, 0, .15, wood);
  if (R() < .55) { const x = outX - f * .3; bx(x, Y0 + .3, .4, .4, 0, .22, wood, { solid: true }); bx(x, Y0 + .3, .32, .3, .22, .46, L9T.metal, { col: [60, 60, 62] }); }
  // 編みかけの、大きすぎる編み物
  if (R() < .5) {
    const kc = [200, 200, 200], K = L9T.knit;
    B.quad([[outX - f * .05, sy - .6, .435], [outX - f * .05, sy + .45, .435], [sx - f * .33, sy + .5, .215], [sx - f * .33, sy - .62, .215]], [0, 0, 1.4, 0, 1.4, .8, 0, .8], [-f * .5, 0, .85], K, { col: kc, two: true });
    B.quad([[sx - f * .33, sy - .62, .215], [sx - f * .33, sy + .5, .215], [sx - f * .36, sy + .52, .03], [sx - f * .36, sy - .64, .03]], [0, .8, 1.4, .8, 1.4, 1.05, 0, 1.05], [-f, 0, 0], K, { col: kc, two: true });
    B.quad([[sx - f * .36, sy - .64, .032], [sx - f * .36, sy + .52, .032], [sx - f * 1.5, sy + .7, .03], [sx - f * 1.45, sy - .4, .03]], [0, 1.05, 1.4, 1.05, 1.4, 2.2, 0, 2.2], [0, 0, 1], K, { col: kc, two: true });
    bx(sx - f * .5, sy + .15, 1.5, .03, .24, .27, wood, { col: [220, 200, 150] }); bx(sx - f * .2, sy - .5, .03, 1.2, .29, .32, wood, { col: [220, 200, 150] });
    use(sx - f * .3, sy, 'l9knit');
  }
  // 2 階へ上がれない階段
  if (h.floors > 1) {
    const n = 9, x0 = px + f * 2.35;
    for (let k = 0; k < n; k++) { const a = x0 - f * k * .2, b = a - f * .2; B.box(Math.min(a, b), Y1 - .55, Math.max(a, b), Y1, 0, Math.min(C - .002, (k + 1) * .11), wood); }
    B.solids.push([Math.min(x0, x0 - f * n * .2), Y1 - .55, Math.max(x0, x0 - f * n * .2), Y1]);
    use(x0 - f * .3, Y1 - .6, 'l9stairs');
  } else { bx(livX, Y1 - .18, .9, .3, 0, .7, wood, { solid: true }); for (const z of [.24, .46]) B.wall(false, Y1 - .335, livX - .42, livX + .42, z, z + .015, [0, -1, 0], L9T.trim, { step: 9 }); }
  // 台所：流し・こんろ・冷蔵庫・ごみ箱
  const kx0 = kitX + f * .22, ky = (Y0 + py) / 2, kl = py - Y0;
  bx(kx0, ky - .08, .42, kl - .22, 0, .36, L9T.trim, { col: [150, 146, 132], solid: true }); bx(kx0, ky - .08, .46, kl - .2, .36, .385, L9T.conc, { col: [170, 170, 170] });
  bx(kx0 + f * .02, ky - .3, .26, .3, .386, .388, L9T.metal, { col: [70, 72, 74] });
  B.wall(true, kitX + f * .435, ky + .1, ky + .52, 0, .36, [f, 0, 0], L9T.stove, { fit: true });
  bx(kitX + f * .15, ky - .05, .26, kl - .5, .62, .92, L9T.trim, { col: [150, 146, 132] });
  bx(px - f * .3, Y0 + .24, .38, .4, 0, .72, L9T.trim, { col: [196, 196, 190], solid: true });
  const tx = px - f * .26, ty = py - .24;                       // ごみ箱（缶詰がぎっしり）
  if (Math.abs(ty - h.gaps[0]) > .3) {
    bx(tx, ty, .24, .24, 0, .3, L9T.metal, { col: [110, 118, 112], solid: true });
    for (let k = 0; k < 7; k++) { const a = (k % 3 - 1) * .075, b = (((k / 3) | 0) - 1) * .075; bx(tx + a, ty + b, .06, .06, .28, .33 + R() * .03, L9T.metal, { col: [[230, 230, 226], [190, 120, 90], [140, 170, 140]][k % 3] }); }
    use(tx, ty, 'l9trash');
  }
  // 寝室：寝台・箪笥
  const bx0 = kitX + f * .62, by = Y1 - .62;
  bx(bx0, by, 1.15, .95, 0, .14, wood, { solid: true }); bx(bx0, by, 1.1, .9, .14, .25, cl, { col: [216, 212, 200] }); bx(bx0 + f * .12, by, .86, .93, .16, .268, cl, { col: [[110, 124, 150], [150, 100, 96], [112, 134, 108]][(R() * 3) | 0] });
  bx(kitX + f * .24, by, .24, .56, .25, .3, cl, { col: [230, 228, 220] }); bx(kitX + f * .03, by, .05, 1, 0, .5, wood);
  use(bx0, by - .2, 'l9bed');
  if (py + .75 < Y1 - 1.1 || true) { const dy = py + .045 + .14; bx(kitX + f * .5, dy, .7, .26, 0, .42, wood, { col: [170, 150, 130], solid: true }); for (const z of [.14, .28]) B.wall(false, dy + .133, kitX + f * .5 - .33, kitX + f * .5 + .33, z, z + .012, [0, 1, 0], L9T.trim, { step: 9, col: [90, 80, 60] }); use(kitX + f * .5, dy, 'l9drawer'); }
  use(h.doorX, -hd + .05, 'l9door');
  use(h.doorX + f * .42, Y0 + .02, 'l9switch');
  B.quad([[h.doorX + f * .42 - .025, Y0 + .012, .52], [h.doorX + f * .42 + .025, Y0 + .012, .52], [h.doorX + f * .42 + .025, Y0 + .012, .45], [h.doorX + f * .42 - .025, Y0 + .012, .45]], [0, 0, .1, 0, .1, .1, 0, .1], [0, 1, 0], T);
  h.near = { out: O.Q, in: B.Q, solids: [...B.solids, ...O.solids], uses, bed: B.wp(bx0 + f * .85, by - .15), bedDir: B.wp(bx0, by), door: null };
  if (h.gar) { const g = h.gar; h.near.solids.push([g.x - g.hw, g.y - g.hd, g.x + g.hw, g.y + g.hd]); }
  if (h.chim) h.near.solids.push([h.chim * hw - .22, .3, h.chim * hw + .22, .85]);
  l9DoorQuads(w, h);
  return h.near;
}
// 玄関の扉：doorT（0 閉〜1 開）に合わせて作り直す。蝶番は仕切りの側、内へ開く
function l9DoorQuads(w, h) {
  const lamps = l9Lamps(w, h.x, h.y, 14), f = h.flip, a = h.doorT * 1.65, x0 = h.doorX - f * .27, y0 = -h.hd + .05, dx = f * Math.cos(a) * .54, dy = Math.sin(a) * .54, n = [-Math.sin(a) * f, Math.cos(a), 0];
  const mk = (s, light) => { const B = l9Builder(h, light), o = s * .012; B.quad([[x0 + n[0] * o, y0 + n[1] * o, .838], [x0 + dx + n[0] * o, y0 + dy + n[1] * o, .838], [x0 + dx + n[0] * o, y0 + dy + n[1] * o, .02], [x0 + n[0] * o, y0 + n[1] * o, .02]], [0, 0, .999, 0, .999, .999, 0, .999], [n[0] * s, n[1] * s, 0], h.door); return B.Q[0]; };
  h.near.door = [mk(-1, (x, y, z, nx, ny, nz) => l9Light(x, y, z, nx, ny, nz, lamps, [], h)), mk(1, (x, y, z, nx, ny, nz) => l9LightIn(h, x, y, z, nx, ny, nz, lamps))];
}

// ================= 区画の中身 =================
const l9Key = (cx, cy) => cx + ',' + cy;
const l9Chunk = (w, x, y) => w.chunks.get(l9Key(Math.floor(x / L9.S), Math.floor(y / L9.S)));
function l9Near(w, x, y) { const cx = Math.floor(x / L9.S), cy = Math.floor(y / L9.S), o = []; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const c = w.chunks.get(l9Key(cx + i, cy + j)); if (c) o.push(c); } return o; }
const l9Lamps = (w, x, y, r) => l9Near(w, x, y).flatMap(c => c.lamps).filter(l => (l.x - x) ** 2 + (l.y - y) ** 2 < r * r);

// 家・木・標識などを置いて、明るさを焼く。時間がかかるので少しずつ進める（yield）
function* l9Fill(w, c, seed) {
  const { S, RES, RW } = L9, R = mulberry32(seed), N = S * RES + 1, near = l9Near(w, c.ox + S / 2, c.oy + S / 2);
  const out = { houses: [], trees: [], solids: [], posts: [], pave: [], alley: null, rails: null, quads: [] };
  const rdAll = (x, y) => { let d = 99; for (const q of near) { const e = l9Rd(q, x, y); if (e < d) d = e; } return d; };
  const inside = (x, y, m) => x > c.ox + m && x < c.ox + S - m && y > c.oy + m && y < c.oy + S - m;
  // 向きのある箱が、道や区画の外・ほかの家にかからないか
  const fits = (x, y, cs, sn, x0, y0, x1, y1, minRd) => {
    for (let i = 0; i <= 4; i++) for (let j = 0; j <= 3; j++) {
      const lx = x0 + (x1 - x0) * i / 4, ly = y0 + (y1 - y0) * j / 3, X = x + lx * cs - ly * sn, Y = y + lx * sn + ly * cs;
      if (!inside(X, Y, .3) || rdAll(X, Y) < minRd) return false;
      if (out.houses.some(h => { const q = l9Loc(h, X, Y), g = h.gar ? 2.1 : 0; return q[0] > -h.hw - (h.flip > 0 ? g : 0) - .7 && q[0] < h.hw + (h.flip < 0 ? g : 0) + .7 && Math.abs(q[1]) < h.hd + .9; })) return false;
      if (out.alley) { const a = out.alley, dx = X - a.x, dy = Y - a.y, u = dx * a.nx + dy * a.ny, v = -dx * a.ny + dy * a.nx; if (u > -1 && u < 8.6 && Math.abs(v) < .9) return false; }
      if (out.rails) { const a = out.rails, dx = X - a.x, dy = Y - a.y; if (Math.abs(dx * a.nx + dy * a.ny) < a.len + .6 && Math.abs(-dx * a.ny + dy * a.nx) < 1) return false; }
    }
    return true;
  };
  // ---- 細い道：家と家のあいだ、板塀にはさまれて奥へ続く ----
  const spots = [];
  for (const p of c.paths) for (let s = 1; s < p.len; s += .5) for (const sd of [-1, 1]) spots.push([p, s, sd]);
  const first = c.cx === L9.C0 && c.cy === L9.C0;
  if (spots.length && l20Has('Level 364η') && (first || R() < .42)) for (let t = 0; t < 40 && !out.alley; t++) {
    const [p, s, sd] = spots[(R() * spots.length) | 0], q = l9PathAt(p, s), nx = -q.ty * sd, ny = q.tx * sd, x = q.x + nx * (RW + .9), y = q.y + ny * (RW + .9);
    if (first && Math.abs(q.x - c.ox - S / 2) < 5) continue;
    if (c.sign && Math.hypot(c.sign.x - x, c.sign.y - y) < 2) continue;
    if (!fits(x, y, ny, -nx, -.8, 0, .8, 8.4, RW + .7)) continue;
    out.alley = { x, y, nx, ny, len: 8.2 };
  }
  // ---- 踏切：道を横切る線路。両側へ続いている（たどると Level 20η へ） ----
  if (spots.length && (c.cx + c.cy * 3) % 4 === (w.seed & 3)) for (let t = 0; t < 60 && !out.rails; t++) {
    const [p, s] = spots[(R() * spots.length) | 0]; if (p.arc) continue;
    const q = l9PathAt(p, s), nx = -q.ty, ny = q.tx, off = RW + .9, len = RW + 9;
    if (c.sign && Math.hypot(c.sign.x - q.x, c.sign.y - q.y) < 3.5 || c.lamps.some(l => Math.abs((l.px - q.x) * q.tx + (l.py - q.y) * q.ty) < 1)) continue;
    if (!fits(q.x + nx * off, q.y + ny * off, ny, -nx, -.8, 0, .8, 8.4, RW + .7) || !fits(q.x - nx * off, q.y - ny * off, -ny, nx, -.8, 0, .8, 8.4, RW + .7)) continue;
    out.rails = { x: q.x, y: q.y, nx, ny, len };
  }
  // ---- 家 ----
  for (const p of c.paths) for (const sd of R() < .5 ? [-1, 1] : [1, -1]) for (let s = R() * 2.5; s < p.len; s += .7) {
    const q = l9PathAt(p, s), nx = -q.ty * sd, ny = q.tx * sd, h = l9House(R, 0, 0, nx, ny), off = RW + 2.25 + R() * .7 + h.hd;
    h.x = q.x + nx * off; h.y = q.y + ny * off;
    const g = h.gar ? 2.1 : 0;
    if (!fits(h.x, h.y, h.c, h.s, -h.hw - (h.flip > 0 ? g : 0), -h.hd, h.hw + (h.flip < 0 ? g : 0), h.hd, RW + 1.9)) continue;
    if (R() < .1) { s += 5; continue; }                        // ところどころ空き地
    h.idx = out.houses.length; out.houses.push(h);
    out.pave.push({ h, x0: h.doorX - .26, x1: h.doorX + .26, y0: -off + RW, y1: -h.hd });
    if (h.gar) out.pave.push({ h, x0: h.gar.x - .85, x1: h.gar.x + .85, y0: -off + RW - .1, y1: h.gar.y - h.gar.hd });
  }
  // 扉に「Fantasy」と書かれた家：5 区画に 1 つ、いちばん街灯に近い家（乱数の列は使わない）
  if (out.houses.length && (c.cx * 2 + c.cy) % 5 === w.seed % 5) { let b = null, bd = 1e9; for (const h of out.houses) { const x = h.x + h.doorX * h.c + h.hd * h.s, y = h.y + h.doorX * h.s - h.hd * h.c; for (const l of c.lamps) { const d = Math.hypot(l.x - x, l.y - y); if (d < bd) { bd = d; b = h; } } } b = b || out.houses[0]; b.fantasy = true; b.door = L9T.doorF; }
  // 「大衆食堂」の札が出た家（→ Level 6.1η）：5 区画に 1 つ。Fantasy の家とは別の区画
  if (out.houses.length && (c.cx * 2 + c.cy) % 5 === (w.seed + 2) % 5) { let b = out.houses[0], bd = 1e9; for (const h of out.houses) { const x = h.x + h.doorX * h.c + h.hd * h.s, y = h.y + h.doorX * h.s - h.hd * h.c; for (const l of c.lamps) { const d = Math.hypot(l.x - x, l.y - y); if (d < bd) { bd = d; b = h; } } } b.diner = true; b.door = L9T.doorD; }
  if (out.alley) { const a = out.alley; out.pave.push({ h: { x: a.x, y: a.y, c: a.ny, s: -a.nx }, x0: -.3, x1: .3, y0: -1, y1: a.len + 1 }); }
  if (out.rails) { const a = out.rails; out.pave.push({ h: { x: a.x, y: a.y, c: a.ny, s: -a.nx }, x0: -.5, x1: .5, y0: -a.len, y1: a.len }); }
  yield;
  // ---- 地面の標本：道までの距離・舗装までの距離・光 ----
  const G = { rd: new Float32Array(N * N), pv: new Float32Array(N * N), lr: new Float32Array(N * N), lg: new Float32Array(N * N), lb: new Float32Array(N * N) };
  const lamps = near.flatMap(q => q.lamps).filter(l => l.x > c.ox - L9_LAMP_R && l.x < c.ox + S + L9_LAMP_R && l.y > c.oy - L9_LAMP_R && l.y < c.oy + S + L9_LAMP_R);
  for (let j = 0; j < N; j++) {
    const y = c.oy + j / RES;
    for (let i = 0; i < N; i++) {
      const x = c.ox + i / RES, k = j * N + i;
      G.rd[k] = rdAll(x, y);
      let pv = 9;
      for (const p of out.pave) { const q = l9Loc(p.h, x, y), dx = Math.max(p.x0 - q[0], q[0] - p.x1), dy = Math.max(p.y0 - q[1], q[1] - p.y1), d = dx > 0 && dy > 0 ? Math.hypot(dx, dy) : Math.max(dx, dy); if (d < pv) pv = d; }
      G.pv[k] = pv;
      l9Light(x, y, 0, 0, 0, 1, lamps, out.houses, null);
      G.lr[k] = l9Out[0]; G.lg[k] = l9Out[1]; G.lb[k] = l9Out[2];
    }
    if (j % 6 === 5) yield;
  }
  // ---- 家の外側（遠くから見る用） ----
  const light = self => (x, y, z, nx, ny, nz) => l9Light(x, y, z, nx, ny, nz, lamps, out.houses, self);
  for (const h of out.houses) { const B = l9Builder(h, light(h)); l9HouseOut(h, B, false); h.far = B.Q; yield; }
  const world0 = { x: 0, y: 0, c: 1, s: 0 };
  // ---- 街灯の柱 ----
  for (const l of c.lamps) {
    const o = { x: l.px, y: l.py, c: l.ny, s: -l.nx }, B = l9Builder(o, light(null)), M = L9T.metal, dk = { col: [[90, 96, 92], [60, 62, 66], [130, 128, 120], [80, 70, 60]][l.kind] }, z = l.z, e = [l.col[0] * 2.6 + .5, l.col[1] * 2.6 + .5, l.col[2] * 2.6 + .5], glow = { emit: e, col: [255, 255, 255] };
    B.box(-.05, -.05, .05, .05, 0, .16, M, dk); B.box(-.028, -.028, .028, .028, .16, z + (l.kind === 1 ? -.1 : .06), M, dk);
    if (l.kind === 0) { B.box(-.02, -.5, .02, 0, z + .05, z + .08, M, dk); B.box(-.06, -.55, .06, -.18, z, z + .05, M, dk); B.flat(-.05, -.52, .05, -.22, z - .003, -1, L9T.trim, glow); }                 // 腕の伸びた道路灯
    else if (l.kind === 1) { B.box(-.075, -.075, .075, .075, z - .1, z + .1, L9T.trim, glow); B.box(-.1, -.1, .1, .1, z + .1, z + .13, M, dk); B.box(-.085, -.085, .085, .085, z - .12, z - .1, M, dk); l.x = l.px; l.y = l.py; }   // 角形のランタン
    else if (l.kind === 2) { B.box(-.02, -.36, .02, 0, z + .1, z + .13, M, dk); B.box(-.015, -.36, .015, -.33, z + .02, z + .1, M, dk); B.box(-.07, -.42, .07, -.28, z - .05, z + .02, L9T.trim, glow); }                          // 先から吊り下がった灯り
    else { B.box(-.02, -.4, .02, .4, z + .03, z + .06, M, dk); for (const s of [-1, 1]) B.box(-.06, s * .36 - .06, .06, s * .36 + .06, z - .07, z + .03, L9T.trim, glow); }                                                       // 両側に灯りのある柱
    out.posts.push({ x: l.px, y: l.py, q: B.Q }); out.solids.push([l.px, l.py, .07]);
  }
  // ---- 矢印：道ばたの標識と、路面の白い矢印 ----
  if (c.sign) {
    // 板は道に直角。矢印の向きに歩く人からは ↑、逆から来た人には ↓ に見える
    const s = c.sign, B = l9Builder({ x: s.x, y: s.y, c: -s.ty, s: s.tx }, light(null));
    B.box(-.022, -.022, .022, .022, 0, .98, L9T.metal);
    B.quad([[-.24, .03, .98], [.24, .03, .98], [.24, .03, .52], [-.24, .03, .52]], [.999, 0, .999, .999, 0, .999, 0, 0], [0, 1, 0], L9T.sign);
    B.quad([[-.24, -.03, .98], [.24, -.03, .98], [.24, -.03, .52], [-.24, -.03, .52]], [0, 0, 0, .999, .999, .999, .999, 0], [0, -1, 0], L9T.sign);
    const P = l9Builder({ x: s.rx, y: s.ry, c: s.tx, s: s.ty }, light(null));
    for (let i = 0; i < 3; i++) P.quad([[-1.1 + i * .74, -.36, .004], [-1.1 + (i + 1) * .74, -.36, .004], [-1.1 + (i + 1) * .74, .36, .004], [-1.1 + i * .74, .36, .004]], [i / 3, 0, (i + 1) / 3 - .001, 0, (i + 1) / 3 - .001, .999, i / 3, .999], [0, 0, 1], L9T.paint);
    out.posts.push({ x: s.x, y: s.y, q: [...B.Q, ...P.Q] }); out.solids.push([s.x, s.y, .06]);
  }
  // ---- 踏切と線路 ----
  if (out.rails) {
    const a = out.rails, o = { x: a.x, y: a.y, c: a.ny, s: -a.nx }, st = { col: [176, 172, 164] }, wd = { col: [150, 128, 110] };
    for (let u = -a.len; u < a.len - .1; u += 2) {
      const B = l9Builder(o, light(null)), e = Math.min(a.len, u + 2), onRoad = u + 1 > -RW - .3 && u + 1 < RW + .3;
      if (!onRoad) for (let q = u + .15; q < e; q += .4) B.box(-.46, q, .46, q + .16, 0, .03, L9T.wood, wd);
      for (const s of [-.3, .3]) B.box(s - .025, u, s + .025, e, 0, onRoad ? .035 : .075, L9T.metal, st);
      const m = B.wp(0, (u + e) / 2); out.posts.push({ x: m[0], y: m[1], q: B.Q, r: 1.6 });
    }
    for (const s of [-1, 1]) {                               // 警報機：黄と黒の柱・交差した板・消えた赤い灯・上がったままの遮断棒
      const B = l9Builder(o, light(null)), x = s * .85, y = -s * (RW + .4), yl = { col: [226, 190, 60] }, bk = { col: [44, 44, 42] };
      for (let k = 0; k < 6; k++) B.box(x - .03, y - .03, x + .03, y + .03, k * .2, (k + 1) * .2, L9T.metal, k & 1 ? bk : yl);
      for (const d of [-1, 1]) for (let k = -2; k < 2; k++) B.quad([[x + s * .035, y + k * .09, 1.1 + d * k * .06 + .025], [x + s * .035, y + (k + 1) * .09, 1.1 + d * (k + 1) * .06 + .025], [x + s * .035, y + (k + 1) * .09, 1.1 + d * (k + 1) * .06 - .025], [x + s * .035, y + k * .09, 1.1 + d * k * .06 - .025]], [0, 0, 1, 0, 1, .2, 0, .2], [s, 0, 0], L9T.trim, { ...(k & 1 ? bk : yl), two: true });
      B.box(x - .02, y - .16, x + .04, y + .16, .8, .9, L9T.metal, bk); for (const d of [-.1, .1]) B.box(x - .035, y + d - .035, x + .055, y + d + .035, .815, .885, L9T.trim, { col: [120, 26, 24] });
      B.box(x - .1, y + .1, x + .02, y + .22, 0, .4, L9T.metal, yl); for (let k = 0; k < 6; k++) B.box(x - .055, y + .145, x - .025, y + .175, .4 + k * .25, .65 + k * .25, L9T.trim, k & 1 ? bk : yl);
      const m = B.wp(x, y); out.posts.push({ x: m[0], y: m[1], q: B.Q }); out.solids.push([m[0], m[1], .08]);
    }
  }
  // ---- 塀 ----
  const walls = [], fence = (o, x0, y0, x1, y1, H = .8) => { const B = l9Builder(o, light(null)); const v = x0 === x1; for (const s of [-1, 1]) B.wall(v, (v ? x0 : y0) + s * .02, v ? y0 : x0, v ? y1 : x1, 0, H, v ? [s, 0, 0] : [0, s, 0], L9T.fence, { step: 1.2 }); const m = B.wp((x0 + x1) / 2, (y0 + y1) / 2); out.posts.push({ x: m[0], y: m[1], q: B.Q, r: 5 }); walls.push({ o, b: [x0 - .04, y0 - .04, x1 + .04, y1 + .04], x: m[0], y: m[1], r: Math.hypot(x1 - x0, y1 - y0) / 2 + .3 }); };
  if (out.alley) { const a = out.alley, o = { x: a.x, y: a.y, c: a.ny, s: -a.nx }; fence(o, -.5, 0, -.5, a.len, .95); fence(o, .5, 0, .5, a.len, .95); }
  for (const h of out.houses) if (R() < .45) { const s = h.flip, x = s * (h.hw + .42); fence(h, x, -.2, x, h.hd + 1.1); if (R() < .6) fence(h, Math.min(x, x - s * 2.6), h.hd + 1.1, Math.max(x, x - s * 2.6), h.hd + 1.1); }
  out.walls = walls;
  yield;
  // ---- 郵便受け・植え込み・木 ----
  for (const h of out.houses) {
    if (R() < .7) { const p = out.pave.find(q => q.h === h && q.x1 - q.x0 > 1) || out.pave.find(q => q.h === h), o = { x: h.x, y: h.y, c: h.c, s: h.s }, B = l9Builder(o, light(null)), x = p.x1 + .2, y = p.y0 + .85, c2 = { col: [[200, 200, 200], [90, 100, 130], [150, 60, 50]][(R() * 3) | 0] }; B.box(x - .025, y - .025, x + .025, y + .025, 0, .38, L9T.wood); B.box(x - .07, y - .13, x + .07, y + .13, .38, .5, L9T.metal, c2); const m = B.wp(x, y); out.posts.push({ x: m[0], y: m[1], q: B.Q }); out.solids.push([m[0], m[1], .07]); }
    for (let k = 0; k < 4; k++) { const lx = -h.hw + .3 + R() * (h.hw * 2 - .6); if (Math.abs(lx - h.doorX) < .85) continue; const y = -h.hd - .28, sz = .34 + R() * .22; out.trees.push({ x: h.x + lx * h.c - y * h.s, y: h.y + lx * h.s + y * h.c, tex: L9B.bush[k & 1], w: sz * 1.5, h: sz, sw: .02 }); }
  }
  const clear = (x, y, m) => !out.houses.some(h => { const q = l9Loc(h, x, y), g = h.gar ? 2.1 : 0; return q[0] > -h.hw - (h.flip > 0 ? g : 0) - m && q[0] < h.hw + (h.flip < 0 ? g : 0) + m && Math.abs(q[1]) < h.hd + m; });
  for (let t = 0; t < 60 && out.trees.length < 60; t++) {
    const x = c.ox + .5 + R() * (S - 1), y = c.oy + .5 + R() * (S - 1), rd = rdAll(x, y);
    if (rd < RW + .95 || !clear(x, y, .7)) continue;
    if (out.pave.some(p => { const q = l9Loc(p.h, x, y); return q[0] > p.x0 - .4 && q[0] < p.x1 + .4 && q[1] > p.y0 - .4 && q[1] < p.y1 + .4; })) continue;
    if (rd > 9 && R() < .6) continue;
    const r = R(), kind = r < .36 ? 'fir' : r < .62 ? 'bare' : 'leafy', a = L9B[kind], H = kind === 'fir' ? 2.2 + R() * 2.4 : 2.4 + R() * 1.6;
    out.trees.push({ x, y, tex: a[(R() * a.length) | 0], h: H, w: H * (kind === 'fir' ? .62 : .84), sw: kind === 'fir' ? .03 : .07 });
    out.solids.push([x, y, .11]);
  }
  for (const t of out.trees) {                               // 下と上で明るさを変える
    const a = (z, k) => { const s = [0, 0, 0]; for (const [nx, ny] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { l9Light(t.x + nx * .3, t.y + ny * .3, z, nx * .8, ny * .8, .5, lamps, out.houses, null); for (let i = 0; i < 3; i++) s[i] += l9Out[i] * k; } return s; };
    t.lo = a(Math.min(.3, t.h * .3), .36); t.hi = a(t.h * .85, .36);
  }
  out.G = G;
  return out;
}
// 区画を作り始める / 進める
function l9Start(w, c, seed) { return { c, it: l9Fill(w, c, seed) }; }
function l9Finish(w, c, out) { l9DropNear(w, c); Object.assign(c, out, { ready: true }); w.dirty = true; }
function l9DropNear(w, c) { for (const h of c.houses || []) l9FreeNear(w, h); }
function l9FreeNear(w, h) { if (!h.near) return; for (const s of h.near.uses) { const i = w.sprites.indexOf(s); if (i >= 0) w.sprites.splice(i, 1); } h.near = null; w.nearHouses.delete(h); }

// 描画用に、周りの 3x3 区画の地面をひと続きに並べる
function l9Compose(w, cx, cy) {
  const { S, RES } = L9, n = S * RES, N = n * 3 + 1, V = w.view || (w.view = { N, rd: new Float32Array(N * N), pv: new Float32Array(N * N), lr: new Float32Array(N * N), lg: new Float32Array(N * N), lb: new Float32Array(N * N) });
  V.ox = (cx - 1) * S; V.oy = (cy - 1) * S; V.cx = cx; V.cy = cy;
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
    const c = w.chunks.get(l9Key(cx - 1 + i, cy - 1 + j)), G = c && c.ready ? c.G : null;
    for (const k of ['rd', 'pv', 'lr', 'lg', 'lb']) for (let y = 0; y <= n; y++) {
      const o = (j * n + y) * N + i * n;
      if (G) V[k].set(G[k].subarray(y * (n + 1), (y + 1) * (n + 1)), o); else V[k].fill(k === 'rd' ? 30 : k === 'pv' ? 9 : .06, o, o + n + 1);
    }
  }
  w.dirty = false;
}
function l9Field(w, k, x, y) {
  const V = w.view, fx = (x - V.ox) * L9.RES, fy = (y - V.oy) * L9.RES, ix = fx | 0, iy = fy | 0;
  if (fx < 0 || fy < 0 || ix >= V.N - 1 || iy >= V.N - 1) return k === 'rd' ? 30 : k === 'pv' ? 9 : .06;
  const a = V[k], i = iy * V.N + ix, tx = fx - ix, ty = fy - iy, p = a[i] + (a[i + 1] - a[i]) * tx, q = a[i + V.N] + (a[i + V.N + 1] - a[i + V.N]) * tx;
  return p + (q - p) * ty;
}

// 今いる家（中にいれば）
function l9HouseAt(w, x, y, m = 0) {
  const c = l9Chunk(w, x, y); if (!c || !c.houses) return null;
  return c.houses.find(h => { const q = l9Loc(h, x, y); return Math.abs(q[0]) < h.hw - m && Math.abs(q[1]) < h.hd - m; }) || null;
}
// そこに立てないか
function l9Blocked(w, x, y) {
  const r = .12;
  for (const c of l9Near(w, x, y)) {
    if (!c.ready) { if (Math.floor(x / L9.S) === c.cx && Math.floor(y / L9.S) === c.cy) return true; continue; }
    for (const s of c.solids) { const dx = s[0] - x, dy = s[1] - y, q = s[2] + r; if (dx * dx + dy * dy < q * q) return true; }
    for (const s of c.walls) { if ((s.x - x) ** 2 + (s.y - y) ** 2 > s.r * s.r + .5) continue; const q = l9Loc(s.o, x, y); if (q[0] > s.b[0] - r && q[0] < s.b[2] + r && q[1] > s.b[1] - r && q[1] < s.b[3] + r) return true; }
    for (const h of c.houses) {
      if ((h.x - x) ** 2 + (h.y - y) ** 2 > (h.rad + 1) ** 2) continue;
      const q = l9Loc(h, x, y);
      if (!h.near) { const g = h.gar; if (Math.abs(q[0]) < h.hw + r && Math.abs(q[1]) < h.hd + r || g && Math.abs(q[0] - g.x) < g.hw + r && Math.abs(q[1] - g.y) < g.hd + r) return true; continue; }
      if (!h.doorOpen && Math.abs(q[0] - h.doorX) < .27 + r && Math.abs(q[1] + h.hd - .05) < .05 + r) return true;
      for (const b of h.near.solids) if (q[0] > b[0] - r && q[0] < b[2] + r && q[1] > b[1] - r && q[1] < b[3] + r) return true;
    }
  }
  return false;
}

function buildLevel9(seed) {
  const { S, C0 } = L9, MW = C0 * 2 * S;
  const w = { name: 'level9', open: true, MW, MH: MW, map: new Uint8Array(0), nmask: new Uint8Array(1), LR: 1, fogK: .06, eye: .6, fog: [7, 9, 10], sprites: [], boxes: null, tex: {}, floor: new Uint8Array(0), floorVar: new Uint8Array(0),
    seed, epoch: 1, fixed: typeof MP !== 'undefined' && MP.active, chunks: new Map(), edges: new Map(), jobs: [], nearHouses: new Set(), dirty: true, suburb: true };
  w.sampleFn = (x, y) => w.view ? (l9Field(w, 'lr', x, y) + l9Field(w, 'lg', x, y) + l9Field(w, 'lb', x, y)) / 3 : .1;
  w.blockFn = (x, y) => l9Blocked(w, x, y);
  // 最初の 3x3 区画は、まとめて作る
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) w.chunks.set(l9Key(C0 + i, C0 + j), l9Layout(w, C0 + i, C0 + j));
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const c = w.chunks.get(l9Key(C0 + i, C0 + j)), it = l9Fill(w, c, c.seed); let r; do r = it.next(); while (!r.done); l9Finish(w, c, r.value); }
  l9Compose(w, C0, C0);
  // 着く場所：最初の区画の道の上
  const c = w.chunks.get(l9Key(C0, C0)), p = c.paths[0], q = l9PathAt(p, p.len * .3);
  w.spawn = { x: q.x, y: q.y, a: Math.atan2(q.ty, q.tx) };
  return w;
}
