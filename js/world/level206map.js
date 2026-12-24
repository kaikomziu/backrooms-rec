// ---------- Level -206（輝く下水道）の地形 ----------
// ・1 辺 64 マスの区画が、上下左右に果てなくくり返す（高さの表は折り返して読むので、つなぎ目が無い）。置物と箱だけは、まわりの区画にも写しを置く
// ・6 × 6 の節を、水のたまったトンネル・乾いた廊下・段を上り下りする階段でつなぐ。節の 3 つは、柱の並ぶ広間
// ・トンネルの脇に、個室・「6.1」の廊下・地上への梯子・自動販売機のくぼみが開いている
function buildLevel206(seed) {
  const { P, RES, N } = N6, R = mulberry32(seed + 206), T = n6Tex(), n = 6, C = P / n, segs = [], rects = [], K = l20Kit(), { BOX, use } = K, pk = a => a[(R() * a.length) | 0], mod = v => ((v % P) + P) % P;
  const seg = o => { o.ra = (o.r + o.h1) / 2; o.W = 2 * (o.z0 + 1.5708 * o.ra); o.off = o.off ?? ((o.c * 977 + o.v * 311) | 0) % 1024; o.nt = o.nt ?? 3; segs.push(o); return o; };
  // ---- つながり：全部の節が 1 つにつながるまで足し、そのあと近道を足す ----
  const par = [...Array(36).keys()], find = a => par[a] === a ? a : par[a] = find(par[a]), all = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) all.push([i, j, 0], [i, j, 1]); for (let k = all.length - 1; k > 0; k--) { const m = (R() * (k + 1)) | 0; [all[k], all[m]] = [all[m], all[k]]; }
  const pick0 = [], rest = []; for (const e of all) { const a = find(e[1] * n + e[0]), b = find(e[2] ? ((e[1] + 1) % n) * n + e[0] : e[1] * n + (e[0] + 1) % n); if (a !== b) { par[a] = b; pick0.push(e); } else rest.push(e); } for (const e of rest) if (R() < .32) pick0.push(e);
  const pos = i => (i + .5) * C, tunnels = [];
  // 種類：いちばん始めの 24 本はトンネル。残りに、廊下と階段が混ざる
  pick0.forEach(([i, j, v], k) => {
    const q = k < 20 ? 0 : R(), c = pos(v ? i : j), a0 = pos(v ? j : i), a1 = a0 + C;
    if (q < .45) { tunnels.push(seg({ v, c, a0: a0 - 1.25, a1: a1 + 1.25, r: 1.25, z0: .5, h1: .85, wet: true, i, j, base: a0 })); rects.push(rect(v, c, a0 - 1.3, a1 + 1.3, 1.25)); }
    else if (q < .74) { seg({ v, c, a0, a1, r: .78, z0: .6, h1: .42, wet: false, nt: 2 }); rects.push(rect(v, c, a0, a1, .78)); }
    else { seg({ v, c, a0, a1, r: 1, z0: .62, h1: .5, wet: false, st: .8, pad: 1.7 }); rects.push(rect(v, c, a0, a1, 1)); }
  });
  function rect(v, c, a, b, r) { return v ? [c - r, a, c + r, b] : [a, c - r, b, c + r]; }
  // どの節にも、トンネルと同じ広さの場所を置く（廊下どうしの角が欠けないように）
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) seg({ v: 0, c: pos(j), a0: pos(i) - 1.25, a1: pos(i) + 1.25, r: 1.25, z0: .5, h1: .85, wet: true });
  // ---- 柱の広間 ----
  const halls = [], pil = []; for (let k = 0; k < 60 && halls.length < 3; k++) { const i = (R() * n) | 0, j = (R() * n) | 0; if (halls.some(h => Math.abs(h[0] - i) + Math.abs(h[1] - j) < 2)) continue; halls.push([i, j]); const x = pos(i), y = pos(j); seg({ v: 0, c: y, a0: x - 3.4, a1: x + 3.4, r: 2.7, z0: .95, h1: .6, wet: true, hall: true }); rects.push([x - 3.4, y - 2.7, x + 3.4, y + 2.7]); for (const a of [-2.3, 2.3]) for (const b of [-1.55, 1.55]) pil.push({ x: x + a, y: y + b, r: .24 }); }
  // 広間につながる階段は、広間の床へ下りきってから入る
  for (const G of segs) if (G.st && halls.some(([i, j]) => { const e = G.v ? [pos(i), pos(j)] : [pos(j), pos(i)]; return Math.abs(n6Wrap(G.c - e[0])) < .1 && (Math.abs(n6Wrap(G.a0 - e[1])) < .1 || Math.abs(n6Wrap(G.a1 - e[1])) < .1); })) G.pad = 3.9;
  // ---- トンネルの脇に開いた場所 ----
  const hit = q => rects.some(r => { for (const ox of [-P, 0, P]) for (const oy of [-P, 0, P]) if (q[0] + ox < r[2] + .35 && q[2] + ox > r[0] - .35 && q[1] + oy < r[3] + .35 && q[3] + oy > r[1] - .35) return true; return false; });
  // 場所を 1 つ取る。戻り値の B(奥0, 奥1, 横0, 横1, z0, z1, 絵) と pt(奥, 横) は、トンネルの壁からの奥行きで決まる
  const place = (r, len) => {
    for (let k = 0; k < 900; k++) {
      const e = pk(tunnels), s = R() < .5 ? -1 : 1, t = e.base + 1.7 + r + R() * (C - 3.4 - r * 2), w0 = e.c + s * (e.r + .02), q = e.v ? [Math.min(w0, w0 + s * len) + s * .4, t - r, Math.max(w0, w0 + s * len) + s * .4, t + r] : [t - r, Math.min(w0, w0 + s * len) + s * .4, t + r, Math.max(w0, w0 + s * len) + s * .4]; if (t - r < e.base + 1.6 || hit(q)) continue; rects.push(q);
      const pt = (al, lat) => e.v ? [w0 + s * al, t + lat] : [t + lat, w0 + s * al], B = (a, b, c, d, z0, z1, o) => { const p = pt(a, c), q2 = pt(b, d); return BOX(Math.min(p[0], q2[0]), Math.min(p[1], q2[1]), Math.max(p[0], q2[0]), Math.max(p[1], q2[1]), z0, z1, { L: .5, ...o }); };
      const sg = (a, b, r1, o) => { const u = w0 + s * a - (a < 0 ? s * e.r : 0), v = w0 + s * b; return seg({ v: 1 - e.v, c: t, a0: Math.min(u, v), a1: Math.max(u, v), r: r1, h1: 0, flat: true, wet: false, ...o }); }, ang = (s > 0 ? 0 : Math.PI) + (e.v ? 0 : Math.PI / 2 * (s > 0 ? 1 : -1) - (s > 0 ? 0 : Math.PI));
      const f = [e.v ? s : 0, e.v ? 0 : s]; return { pt, B, sg, a: Math.atan2(f[1], f[0]), f, e, t, s };
    }
    return null;
  };
  const fl = .08, uses = [], paths = [], U = (q, al, lat, id, o) => { const p = q.pt(al, lat); return use(p[0], p[1], id, { ...o, mx: q.pt(-.6, 0)[0], my: q.pt(-.6, 0)[1], ma: Math.atan2(-q.f[1], -q.f[0]) }); }, need = (r, len, k, fn) => { let got = 0; for (let i = 0; i < k; i++) { const q = place(r, len); if (q) { fn(q, i); got++; } } return got; }, count = {};
  // 個室（はじめの 2 つに「-33」の扉）
  count.room = need(1.45, 3.7, 4, (q, i) => {
    q.sg(-1, .5, .42, { z0: 1, nt: 0 }); q.sg(.42, 3.7, 1.45, { z0: 1.12, room: true, nt: 1 }); const { B } = q;
    B(2.2, 3.6, -1.38, -.5, fl, .24, { col: [92, 62, 44], solid: true }); B(2.18, 3.62, -1.4, -.48, .24, .33, { tex: T.quilt, solid: true }); B(2.2, 3.6, -1.38, -1.05, .33, .39, { tex: T.linen }); B(2.16, 3.64, -1.43, -1.38, fl, .62, { col: [92, 62, 44] }); U(q, 2.9, -.6, 'n6bed');
    B(1.55, 1.95, -1.38, -1, fl, .32, { col: [92, 62, 44], solid: true }); B(1.7, 1.8, -1.24, -1.14, .32, .42, { col: [180, 150, 90] }); B(1.62, 1.88, -1.32, -1.06, .42, .54, { tex: T.lamp, emit: .75 });
    B(.95, 1.9, 1.02, 1.38, .36, .4, { tex: l53Wood, solid: true }); for (const a of [1, 1.85]) B(a - .02, a + .02, 1.06, 1.34, fl, .36, { col: [70, 50, 40] }); B(1.2, 1.42, .72, .92, .2, .24, { tex: T.quilt, solid: true }); B(1.2, 1.42, .7, .73, .24, .5, { col: [92, 62, 44] }); U(q, 1.4, 1.1, 'n6desk', { k: i });
    if (i < 2 && l20Has('Level 330')) { B(3.6, 3.69, .12, .82, fl, .94, { tex: T.door, fit: true, L: .75 }); U(q, 3.55, .47, 'n6door33'); }
  });
  // 「6.1」と表示された廊下
  count.c61 = need(.7, 6.4, 2, q => { q.sg(-1, 6.4, .62, { z0: 1, nt: 1 }); q.B(.1, .13, -.36, .36, .74, .97, { tex: T.s61, fit: true, far: 40 }); const p = q.pt(5.7, 0), b = q.pt(-.6, 0); paths.push({ x: p[0], y: p[1] }); q.B(6.28, 6.38, -.62, .62, fl, 1, { col: [4, 3, 3], L: .1 }); });
  // 地上への梯子
  count.ladder = need(.55, 1.5, 2, q => {
    q.sg(-1, 1.5, .5, { z0: 2.6, nt: 0, lit: 1 }); const { B } = q; for (const s of [-1, 1]) B(1.3, 1.34, s * .2 - .02, s * .2 + .02, fl, 2.55, { col: [150, 156, 160], L: .6 }); for (let z = .2; z < 2.5; z += .16) B(1.31, 1.34, -.2, .2, z, z + .025, { col: [176, 182, 186], L: .7 + z * .3 });
    B(.95, 1.48, -.46, .46, 2.5, 2.58, { col: [235, 246, 255], emit: 1.3 }); B(.1, .13, -.32, .32, .78, .98, { tex: T.sUp, fit: true, far: 40 }); U(q, 1.25, 0, 'n6ladder');
  });
  count.vend = need(.5, .62, 7, q => { q.sg(-1, .62, .46, { z0: .98, nt: 0, lit: .35 }); q.B(.2, .56, -.32, .32, fl, .86, { col: [30, 24, 50], solid: true }); q.B(.17, .2, -.3, .3, fl + .01, .85, { tex: T.vend, fit: true, far: 40 }); U(q, .15, 0, 'n6vend'); });
  // ---- 落書き・ネオン管に触れる所 ----
  const grafs = T.graf.map((tex, i) => i).sort(() => R() - .5), eSp = tunnels.slice().sort(() => R() - .5); let gi = 0;
  for (const e of eSp) { if (gi >= 14) break; for (let k = 0; k < 6; k++) { const a = e.base + 2.3 + R() * (C - 4.6), side = R() < .5 ? -1 : 1, x = e.v ? e.c + side * 2.2 : a, y = e.v ? a : e.c + side * 2.2; if (rects.some(r => mod(x) > mod(r[0]) - .9 && mod(x) < mod(r[0]) + r[2] - r[0] + .9 && mod(y) > mod(r[1]) - .9 && mod(y) < mod(r[1]) + r[3] - r[1] + .9)) continue; const id = grafs[gi++ % grafs.length]; (e.dec = e.dec || []).push({ a, side, w: 1.15, s0: .14, h: .95, tex: T.graf[id], flip: e.v ? side < 0 : side > 0 }); use(e.v ? e.c + side * 1.1 : a, e.v ? a : e.c + side * 1.1, 'n6graf', { k: id }); break; } }
  eSp.slice(0, 16).forEach(e => { const a = e.base + 1.8, s = R() < .5 ? -1 : 1; use(e.v ? e.c + s * 1.15 : a, e.v ? a : e.c + s * 1.15, 'n6tube'); });
  pil.forEach(p => { segs.push({ v: 3, x: p.x, y: p.y, r: p.r, off: (R() * 200) | 0, c: 0, nt: 1 }); use(p.x, p.y, 'n6pillar'); });

  // 描画が速くなるように、区間の持ち物の並びをそろえる
  for (let k = 0; k < segs.length; k++) { const g = segs[k]; segs[k] = { v: g.v, c: g.c, x: g.x || 0, y: g.y || 0, a0: g.a0 || 0, a1: g.a1 || 0, r: g.r, z0: g.z0 || 0, h1: g.h1 || 0, ra: g.ra || 0, W: g.W || 0, off: g.off, nt: g.nt, flat: !!g.flat, room: !!g.room, hall: !!g.hall, wet: !!g.wet, st: g.st || 0, pad: g.pad || 0, lit: g.lit || 0, dec: g.dec || null, tb: g.v === 3 || g.flat ? null : n6Tab(g.W) }; }

  // ---- 高さの表に刻む ----
  const S = N * N, hf = new Float32Array(S).fill(9), hc = new Float32Array(S).fill(-.02), sg = new Uint16Array(S), fk = new Uint8Array(S), kerb = .4;
  segs.forEach((G, id) => {
    if (G.v === 3) return; const i0 = Math.floor((G.a0) * RES), i1 = Math.ceil(G.a1 * RES), j0 = Math.floor((G.c - G.r) * RES), j1 = Math.ceil((G.c + G.r) * RES);
    for (let j = j0; j < j1; j++) { const lat = (j + .5) / RES - G.c, q = Math.abs(lat) / G.r; if (q > 1) continue; const top = G.z0 + G.h1 * Math.sqrt(Math.max(0, 1 - q * q));
      for (let i = i0; i < i1; i++) { const st = G.st ? n6Step(G, (i + .5) / RES) : 0, k = G.v ? ((i & 1023) << 10) | (j & 1023) : ((j & 1023) << 10) | (i & 1023); if (top + st > hc[k]) { hc[k] = top + st; sg[k] = id; } const water = G.wet && (G.hall || lat < G.r - kerb), f = water ? 0 : fl + st; if (f < hf[k]) { hf[k] = f; fk[k] = water ? 1 : G.room ? 3 : 2; } } }
  });
  segs.forEach((G, id) => { if (G.v !== 3) return; for (let j = Math.floor((G.y - .4) * RES); j <= (G.y + .4) * RES; j++) for (let i = Math.floor((G.x - .4) * RES); i <= (G.x + .4) * RES; i++) { const d = Math.hypot((i + .5) / RES - G.x, (j + .5) / RES - G.y), k = ((j & 1023) << 10) | (i & 1023); if (d < G.r + .1) sg[k] = id; if (d < G.r) hc[k] = -.02; } });
  for (let k = 0; k < S; k++) if (hf[k] > 8) { hf[k] = 0; }
  // 壁の中の点にも、となりの区間の番号を移す
  for (let p = 0; p < 3; p++) { const put = []; for (let k = 0; k < S; k++) if (hc[k] < 0 && !fk[k]) { const y = k & ~1023, x = k & 1023; for (const m of [y | (x + 1 & 1023), y | (x - 1 & 1023), (k + 1024) & (S - 1), (k - 1024) & (S - 1)]) if (fk[m]) { put.push(k, m); break; } } for (let q = 0; q < put.length; q += 2) { sg[put[q]] = sg[put[q + 1]]; fk[put[q]] = 9; hf[put[q]] = hf[put[q + 1]]; } }
  // 壁の中の床は、天井（-.02）と出会うように下げておく
  for (let k = 0; k < S; k++) if (hc[k] < 0) { hf[k] = Math.min(hf[k], 0); if (fk[k] === 9) fk[k] = 2; }

  // ---- 置物と箱の写しを、まわりの区画にも置く ----
  const lo = P - 27, hi = 2 * P + 27, boxes = [], sprites = [];
  for (let oy = -P; oy <= 3 * P; oy += P) for (let ox = -P; ox <= 3 * P; ox += P) { for (const b of K.boxes) { const x = b.x0 + ox, y = b.y0 + oy; if (x > lo && x < hi && y > lo && y < hi) boxes.push({ ...b, x0: x, y0: y, x1: b.x1 + ox, y1: b.y1 + oy }); } for (const s of K.sprites) { const x = s.x + ox, y = s.y + oy; if (x > lo && x < hi && y > lo && y < hi) sprites.push({ ...s, x, y, mx: s.mx + ox, my: s.my + oy }); } }
  const e = tunnels.find(t => !rects.slice(tunnels.length).some(() => false)) || tunnels[0], sx = e.v ? e.c - .1 : e.base + 1.6, sy = e.v ? e.base + 1.6 : e.c - .1;
  return { name: 'level206', open: true, neon: { hf, hc, sg, fk, segs }, neonMat: T, MW: 3 * P, MH: 3 * P, map: new Uint8Array(0), nmask: new Uint8Array(1), LR: 1, fogK: .055, eye: .6, fog: [3, 2, 8], sprites, boxes, boxFar: 26, tex: {}, floor: new Uint8Array(0), floorVar: new Uint8Array(0), t: 0, red: 0, seed, paths, count, tunnels, sampleFn: () => .5, spawn: { x: P + mod(sx), y: P + mod(sy), a: e.v ? Math.PI / 2 : 0 } };
}
// 立てない所：壁・柱・またげない段
function n6Block(w, x, y) {
  const { hf, hc } = w.neon, f0 = n6At(hf, cam.x, cam.y); if (n6At(hc, x, y) - n6At(hf, x, y) < .74) return true;
  for (const [a, b] of [[.17, .17], [-.17, .17], [.17, -.17], [-.17, -.17]]) { const f = n6At(hf, x + a, y + b); if (n6At(hc, x + a, y + b) - f < .42 || f - f0 > .3) return true; } return false;
}
