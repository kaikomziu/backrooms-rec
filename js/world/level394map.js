// ---------- Level 394η（赤いチューリップ畑）の地形 ----------
// L394.P マス四方の畑が、端なくくり返す。1 マスは 2.5 メートルくらい。風車と小屋の組・池を、離して置く
// 立体は向きの自由な面（level9map.js の l9Builder・level10map.js の l10Kit）で組み、js/render/tulip.js が描く
const L394 = { P: 112, M: 24, N: 4, MILLS: 7, PONDS: 6, TURN: 12, H: .32, HW: 1, HD: 2, HH: 1.12, HUB: 4.05, RAD: 2.85 };   // N：地面の地図の細かさ ／ TURN：羽が 1 回転する秒数 ／ H：花の高さ
const l394W = v => { const P = L394.P; return ((v % P) + P) % P; }, l394D = v => { const P = L394.P; return v - Math.round(v / P) * P; };   // 端のつながった座標と、近いほうの差
const l394Sun = [.3, .2, .93];
function l394Light(x, y, z, nx, ny, nz) { const s = Math.max(0, nx * l394Sun[0] + ny * l394Sun[1] + nz * l394Sun[2]), k = .6 + .1 * nz + .52 * s + .1 * (nx * .7 + ny * .5); l9Out[0] = k * 1.02; l9Out[1] = k; l9Out[2] = k * .98; }

// 真っ白な風車：日陰の側も、灰色に沈まない
function l394LightW(x, y, z, nx, ny, nz) { l394Light(x, y, z, nx, ny, nz); for (let k = 0; k < 3; k++) l9Out[k] = .84 + l9Out[k] * .16; }

function buildLevel394(seed) {
  const T = l394Tex(), R = mulberry32(seed + 39400), { P, M, N, HH } = L394, MW = P + M * 2, pk = a => a[(R() * a.length) | 0], sites = [], ponds = [], props = [];
  const far = (x, y, l, r) => l.every(o => Math.hypot(l394D(o.x - x), l394D(o.y - y)) > r), spot = (r1, r2, r3) => { for (let k = 0; k < 4000; k++) { const x = R() * P, y = R() * P, s = 1 - k / 9000; if (far(x, y, sites, r1 * s) && far(x, y, ponds, r2 * s)) return [x, y]; } return [R() * P, R() * P]; };
  const wind = R() * 6.283, second = R() < .3 ? 2 : -1;
  // 0 番は必ず、止まっている風車。1 番は、全体が白い風車（どちらも出口なので、行き先の階層がまだ無ければ、ふつうの風車）
  for (let i = 0; i < L394.MILLS; i++) { const [x, y] = spot(36, 0); sites.push({ i, x, y, kind: (i === 0 || i === second) && l20Has('Level 232 η') ? 'still' : i === 1 && l20Has('Level -111 η') ? 'white' : 'turn', a: wind + (R() - .5) * 1.5 }); }
  for (let i = 0; i < L394.PONDS; i++) { const [x, y] = spot(12, 17); ponds.push({ i, x, y, r: 1.05 + R() * .95, ph: R() * 6 }); }
  const w = createWorld({ name: 'level394', MW, MH: MW, map: new Uint8Array(MW * MW), rand: R, LR: 1, lightRadius: 1, ambient: .9, eye: .62, fogK: .006, fog: [186, 206, 226], sky: [90, 140, 210], damp: 0, wallVarRate: [1, 1], ceilStainRate: 0, panelFn: () => 0, tex: { walls: [T.dirt], floor: T.dirt, ceil: [T.dirt], light: T.dirt, deadLight: T.dirt, doors: {} } });
  for (const s of sites) { l394Mill(s, R, T); l394Hut(s, R, T); props.push(...s.uses); }
  for (const p of ponds) for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; props.push(l394Use(p.x + Math.cos(a) * (p.r - .1), p.y + Math.sin(a) * (p.r - .1), 'l394pond', { pond: p })); }
  // 地面の地図：荒れ地（花の無い所）の濃さ 0〜255 と、池からの距離
  const n = P * N, bare = new Uint8Array(n * n), pond = new Float32Array(n * n).fill(9), stamp = (x, y, r, fn) => { const q = Math.ceil(r * N) + 1, cx = Math.round(x * N), cy = Math.round(y * N); for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) fn((((cy + j) % n + n) % n) * n + ((cx + i) % n + n) % n, (cx + i) / N - x, (cy + j) / N - y); };
  const wob = (a, s) => 1 + .07 * Math.sin(a * 3 + s) + .05 * Math.sin(a * 5 + s * 2.3) + .03 * Math.sin(a * 11 + s);
  for (const s of sites) for (const [x, y, r] of [[s.x, s.y, 2.9], [s.hut.x, s.hut.y, 2.95]]) stamp(x, y, r * 1.3, (i, dx, dy) => { const d = Math.hypot(dx, dy), e = r * wob(Math.atan2(dy, dx), s.i * 2 + r), v = Math.max(0, Math.min(1, (e - d) / .5)) * 255; if (v > bare[i]) bare[i] = v; });
  for (const p of ponds) stamp(p.x, p.y, p.r + 1.2, (i, dx, dy) => { const d = Math.hypot(dx, dy) - p.r * wob(Math.atan2(dy, dx), p.ph) * .97; if (d < pond[i]) pond[i] = d; const v = Math.max(0, Math.min(1, (.22 - d) / .16)) * 255; if (v > bare[i]) bare[i] = v; });
  // 池に浮かぶ花：水面のおよそ 1/3
  for (const p of ponds) { const c = Math.round(p.r * p.r * 46); p.fl = Array.from({ length: c }, () => { const a = R() * 6.283, q = Math.sqrt(R()) * (p.r - .1); return [Math.cos(a) * q, Math.sin(a) * q, (R() * 3) | 0, R() * 6.3, R()]; }); }
  // 着く所：どの風車からも離れた畑の中。いちばん近い風車が、左の奥に小さく見える向き
  let sp = null; for (let k = 0; k < 600; k++) { const x = R() * P, y = R() * P, d = Math.min(...sites.map(s => Math.hypot(l394D(s.x - x), l394D(s.y - y)))), g = Math.min(...ponds.map(s => Math.hypot(l394D(s.x - x), l394D(s.y - y)))); if (g > 7 && (!sp || d > sp[2])) sp = [x, y, d]; }
  const s0 = sites.filter(s => s.kind === 'turn').sort((a, b) => Math.hypot(l394D(a.x - sp[0]), l394D(a.y - sp[1])) - Math.hypot(l394D(b.x - sp[0]), l394D(b.y - sp[1])))[0];
  Object.assign(w, { field: true, tulip: true, noCeil: true, wrapP: P, sites, ponds, props, sprites: props.slice(), bare, pond, gn: n, wheat: null, sampleFn: () => .95, blockFn: (x, y) => l394Blocked(w, x, y), spawn: { x: M + sp[0], y: M + sp[1], a: Math.atan2(l394D(s0.y - sp[1]), l394D(s0.x - sp[0])) + .52 } });
  return w;
}
const l394Use = (x, y, id, o) => ({ x, y, w: .3, h: .3, tex: l61Smoke[0], hidden: true, r: 0, use: id, ...o });
// 地面の地図を読む（なめらかに）
function l394At(w, m, x, y) { const n = w.gn, N = L394.N, M = L394.M, a = (l394W(x - M)) * N, b = (l394W(y - M)) * N, i = a | 0, j = b | 0, u = a - i, v = b - j, i1 = i + 1 === n ? 0 : i + 1, j1 = (j + 1 === n ? 0 : j + 1) * n, j0 = j * n; return (m[j0 + i] * (1 - u) + m[j0 + i1] * u) * (1 - v) + (m[j1 + i] * (1 - u) + m[j1 + i1] * u) * v; }
const l394Bare = (w, x, y) => l394At(w, w.bare, x, y) / 255;

// ================= 風車 =================
function l394Mill(s, R, T) {
  const o = { x: s.x, y: s.y, c: -Math.sin(s.a), s: Math.cos(s.a) }, wt = s.kind === 'white', B = l10Kit(o, wt ? l394LightW : l394Light), pk = a => a[(R() * a.length) | 0];   // 向き a が正面（作るときは -y の側）
  const red = R() < .72 || s.i === 2, col = wt ? [206, 206, 206] : pk([[200, 200, 200], [200, 200, 200], [214, 176, 160], [170, 150, 136], [226, 214, 190]]), tw = wt ? T.whiteP : pk(T.tower), trim = wt ? T.white : T.beam, g = wt ? [230, 230, 226] : red ? [84, 150, 126] : [214, 208, 190], prof = [[0, 1.2 + R() * .08], [.55, 1.08], [1.3, .96], [2.2, .85], [3.1, .77], [3.75, .73]], SEG = 16, ring = (z0, r0, z1, r1, tex, c, two) => { for (let i = 0; i < SEG; i++) { const a = i / SEG * 6.2832, b = (i + 1) / SEG * 6.2832, m = (a + b) / 2, sl = (r0 - r1) / Math.max(.05, z1 - z0), l = Math.hypot(1, sl), p = (q, r, z) => [Math.cos(q) * r, Math.sin(q) * r, z]; B.quad([p(a, r1, z1), p(b, r1, z1), p(b, r0, z0), p(a, r0, z0)], [a * .9, -z1, b * .9, -z1, b * .9, -z0, a * .9, -z0], [Math.cos(m) / l, Math.sin(m) / l, sl / l], tex, { col: c, two }); } };
  for (let k = 0; k + 1 < prof.length; k++) ring(prof[k][0], prof[k][1], prof[k + 1][0], prof[k + 1][1], tw, col);
  const ct = wt ? T.whiteP : T.cap, cc = wt ? [210, 210, 210] : pk([[200, 200, 200], [150, 190, 176], [190, 150, 130]]); ring(3.66, .84, 3.82, .84, trim, g); ring(3.82, .84, 4.25, .74, ct, cc); ring(4.25, .74, 4.58, .48, ct, cc); ring(4.58, .48, 4.76, .02, ct, cc); if (R() < .6) ring(.9, 1.07, 1, 1.06, trim, g);
  // 窓（鍵が掛かり、カーテンが引かれている）
  for (const [a, z] of [[-1.2, .55], [-1.95, 1.9], [-1.2, 2.75], [1.1, .7], [2.4, 1.6], [.2, 2.4]]) { const r = 1.215 - z * .125, h = .24, wd = .1, n = [Math.cos(a), Math.sin(a), 0], t = [-Math.sin(a), Math.cos(a)], at = (u, v, d) => [n[0] * (r + d) + t[0] * u, n[1] * (r + d) + t[1] * u, z + v], e = .1 + z * .004; B.quad([at(wd, h / 2, e - .05), at(-wd, h / 2, e - .05), at(-wd, -h / 2, e), at(wd, -h / 2, e)], [0, 0, .999, 0, .999, .999, 0, .999], n, T.win); }
  // 羽の軸と、帽子を回すための横木・つっかい棒
  B.box(-.12, -1.12, .12, -.5, L394.HUB - .1, L394.HUB + .1, trim, { col: g }); B.box(-1.5, -.06, 1.5, .06, 4.02, 4.12, trim, { col: g }); for (const q of [-1, 1]) { B.bar([q * 1.42, 0, 4.04], [q * .86, .1, 2.55], .035, trim, { col: g }); B.box(q * 1.5 - .06, -.09, q * 1.5 + .06, .09, 4, 4.18, T.white); }
  s.q = B.Q; s.sail = (wt ? T.sailW : red ? T.sail : T.sailB)[(R() * (wt ? 1 : red ? 3 : 2)) | 0]; s.len = L394.RAD + (R() - .5) * .2; s.wid = .5 + R() * .1; s.rest = .5 + R() * .5; s.r = 1.24;
  // 羽：絵を貼った面 4 枚と、軸の飾り。角度は描くたびに決める（l394Turn）
  s.blade = []; s.fx = Math.cos(s.a); s.fy = Math.sin(s.a);
  for (let k = 0; k < 4; k++) s.blade.push({ P: new Array(12).fill(0), U: [0, 0, .999, 0, .999, .999, 0, .999], L: new Array(12).fill(wt ? 1.08 : .98), nx: s.fx, ny: s.fy, nz: 0, tex: s.sail, cr: 1, cg: 1, cb: 1, two: true });
  const hb = 1.2, H = [s.x + s.fx * hb, s.y + s.fy * hb]; s.hub = H; s.uses = [];
  for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283; s.uses.push(l394Use(s.x + Math.cos(a) * 1.25, s.y + Math.sin(a) * 1.25, 'l394wall', { site: s })); }
}
// 羽の向き。どの風車も、同じ時計で回る（仲間とも同じになるよう、端末の時刻から決める）
function l394Turn(s, now) {
  const a0 = s.kind === 'still' ? s.rest : now / 1000 / L394.TURN * 6.2831853 % 6.2831853, tx = -s.fy, ty = s.fx, Z = L394.HUB;                 // 正面から見て右回り
  for (let k = 0; k < 4; k++) {
    const a = a0 + k * Math.PI / 2, c = Math.cos(a), q = Math.sin(a), w0 = -s.wid * .32, w1 = s.wid * .95, r0 = .12, r1 = s.len, P = s.blade[k].P, put = (i, r, v, out) => { const h = r * c - v * q, z = r * q + v * c; P[i] = s.hub[0] + tx * -h + s.fx * out; P[i + 1] = s.hub[1] + ty * -h + s.fy * out; P[i + 2] = Z - z; };
    put(0, r0, w0, .02); put(3, r1, w0, .02); put(6, r1, w1, -.02); put(9, r0, w1, -.02);
  }
}

// ================= 小屋 =================
function l394Hut(s, R, T) {
  const { HW: hw, HD: hd, HH: H } = L394, pk = a => a[(R() * a.length) | 0], still = s.kind === 'still', side = R() < .5 ? 1 : -1, da = s.a + side * (1.25 + R() * .3), ha = s.a + (R() - .5) * .3, dist = 3.5;
  // 戸口は -y の側。風車の正面と同じほうを向く
  const h = s.hut = { x: s.x + Math.cos(da) * dist, y: s.y + Math.sin(da) * dist, c: Math.cos(ha + Math.PI / 2), s: Math.sin(ha + Math.PI / 2), site: s, open: false, door: 0, solids: [], crates: [], took: false, still };
  const wins = [{ a: -.75, w: .52, z0: .48, z1: .84 }, { a: .8, w: .52, z0: .48, z1: .84 }], door = { a: 0, w: .76, z0: 0, z1: .92 }, B = l10Kit(h, l394Light), t = .05, W = { step: 2, col: [[200, 200, 200], [184, 176, 170], [212, 196, 176]][s.i % 3] };
  // 中の明るさ：窓からの日差しと、戸口の光
  const I = l10Kit(h, (px, py, z, ax, ay, az) => { const q = l9Loc(h, px, py); let k = .36; for (const e of [-1, 1]) for (const v of wins) { const dx = e * hw - q[0], dy = v.a - q[1], dz = .68 - z, d = Math.hypot(dx, dy, dz) + .05, wx = dx * h.c - dy * h.s, wy = dx * h.s + dy * h.c; k += .5 * Math.max(0, (wx * ax + wy * ay + dz * az) / d + .3) / (1 + d * d * 1.5); } l9Out[0] = k * 1.03; l9Out[1] = k; l9Out[2] = k * .95; });
  B.wall(false, -hd, -hw, hw, 0, H, [0, -1, 0], T.planks, { ...W, holes: [door] }); B.wall(false, hd, -hw, hw, 0, H, [0, 1, 0], T.planks, W); for (const e of [-1, 1]) B.wall(true, e * hw, -hd, hd, 0, H, [e, 0, 0], T.planks, { ...W, holes: wins });
  // 切妻の屋根
  const rise = .4, ov = .14, n = [rise, 0, hw], l = Math.hypot(...n), RF = { col: pk([[196, 120, 104], [150, 150, 146], [176, 156, 130]]) };
  for (const e of [-1, 1]) for (let k = 0; k < 4; k++) { const y0 = -hd - ov + k * (hd + ov) / 2, y1 = y0 + (hd + ov) / 2, x1 = e * (hw + ov), z1 = H - ov * rise / hw; B.quad([[0, y0, H + rise], [0, y1, H + rise], [x1, y1, z1], [x1, y0, z1]], [y0, 0, y1, 0, y1, 1.1, y0, 1.1], [e * n[0] / l, 0, n[2] / l], T.planks, { ...RF, two: true }); }
  for (const e of [-1, 1]) B.quad([[0, e * hd, H + rise], [0, e * hd, H + rise], [hw, e * hd, H], [-hw, e * hd, H]], [0, -rise, 0, -rise, hw, 0, -hw, 0], [0, e, 0], T.planks, W);
  for (const [u, v] of [[-hw, -hd], [hw, -hd], [-hw, hd], [hw, hd]]) B.box(u - .04, v - .04, u + .04, v + .04, 0, H, T.beam);
  for (const e of [-1, 1]) for (const v of wins) { const x = e * hw, a = v.a - v.w / 2, b = v.a + v.w / 2, q = (y0, y1, z0, z1) => B.box(x - .05, y0, x + .05, y1, z0, z1, T.white, { col: [190, 180, 160] }); q(a - .03, b + .03, v.z0 - .04, v.z0); q(a - .03, b + .03, v.z1, v.z1 + .04); q(a - .03, a, v.z0, v.z1); q(b, b + .03, v.z0, v.z1); q(v.a - .01, v.a + .01, v.z0, v.z1); q(a, b, .655, .67); }
  for (const e of [-1, 1]) B.box(e * .41 - .03, -hd - .04, e * .41 + .03, -hd + .06, 0, .95, T.beam); B.box(-.44, -hd - .04, .44, -hd + .06, .92, .98, T.beam);
  // ---- 内側 ----
  const X = hw - t, Y = hd - t, st = { step: .7 }; I.wall(false, -Y, -X, X, 0, H, [0, 1, 0], T.inner, { ...st, holes: [door] }); I.wall(false, Y, -X, X, 0, H, [0, -1, 0], T.inner, st); for (const e of [-1, 1]) I.wall(true, e * X, -Y, Y, 0, H, [-e, 0, 0], T.inner, { ...st, holes: wins });
  for (let y = -Y; y < Y - .01; y += Y / 4) for (const [a, b] of [[-X, 0], [0, X]]) { I.flat(a, y, b, y + Y / 4, .01, 1, T.floor); if (!(still && y + Y / 8 > -.75 && y + Y / 8 < 1)) I.flat(a, y, b, y + Y / 4, H - .01, -1, T.inner); }
  if (still) for (const [a, b, c, d] of [[-X, -.975, -.42, .975], [.42, -.975, X, .975], [-.42, -.975, .42, -.62], [-.42, .8, .42, .975]]) I.flat(a, b, c, d, H - .01, -1, T.inner);   // 四角い穴のまわりの天井
  // 床に落ちる日差し
  for (const e of [-1, 1]) for (const v of wins) I.quad([[e * .42 - .2, v.a - .22, .014], [e * .42 + .2, v.a - .22, .014], [e * .42 + .2 - e * .06, v.a + .2, .014], [e * .42 - .2 - e * .06, v.a + .2, .014]], [0, 0, .4, 0, .4, .4, 0, .4], [0, 0, 1], T.floor, { emit: e > 0 ? [1.35, 1.28, 1.1] : [.98, .94, .84] });
  const S = (a, b, c, d) => h.solids.push([a, b, c, d]), U = (x, y, id, o) => { const q = I.wp(x, y), u = l394Use(q[0], q[1], id, { site: s, hut: h, ...o }); s.uses.push(u); return u; };
  S(-hw, -hd, -.38, -hd + t); S(.38, -hd, hw, -hd + t); S(-hw, hd - t, hw, hd); S(-hw, -hd, -hw + t, hd); S(hw - t, -hd, hw, hd);
  if (!still) {
    const cr = (x, y, k, r = .26) => { for (let j = 0; j < k; j++) { const o = j ? (R() - .5) * .05 : 0, z = j * .27; I.box(x - r + o, y - .2 + o, x + r + o, y + .2 + o, z, z + .2, T.crate, { fit: true }); I.box(x - r + .025 + o, y - .175 + o, x + r - .025 + o, y + .175 + o, z + .19, z + .245, T.blooms); if (j === k - 1) for (let q = 0; q < 6; q++) h.crates.push([x + o + (R() - .5) * (r * 1.6), y + o + (R() - .5) * .3, z + .23, (R() * 3) | 0]); } S(x - r, y - .2, x + r, y + .2); U(x, y - .16, 'l394crate'); };
    const m = R() < .5 ? 1 : -1; for (const [x, y, k] of [[.68, -1.55, 2], [.68, -.95, 4], [.68, -.42, 1], [.68, .2, 3], [-.68, -1.5, 1], [-.68, -.2, 2], [-.68, .2, 4], [-.16, .78, 4], [-.7, .64, 3]]) cr(m * x, y, Math.max(1, Math.min(4, k + (R() < .3 ? -1 : 0))));
    // 積まれた木箱の陰に、机と椅子と棚
    const tx = m * -.52, ty = 1.68; I.box(tx - .36, ty - .22, tx + .36, ty + .22, .27, .3, T.planks); for (const a of [-.32, .32]) for (const b of [-.18, .18]) I.box(tx + a - .02, ty + b - .02, tx + a + .02, ty + b + .02, 0, .27, T.beam); S(tx - .36, ty - .22, tx + .36, ty + .22);
    const cx = tx + m * .52; I.box(cx - .13, ty - .13, cx + .13, ty + .13, .15, .18, T.planks); for (const a of [-.11, .11]) for (const b of [-.11, .11]) I.box(cx + a - .014, ty + b - .014, cx + a + .014, ty + b + .014, 0, .15, T.beam); I.box(cx + m * .12 - .012, ty - .13, cx + m * .12 + .012, ty + .13, .18, .42, T.planks); S(cx - .12, ty - .12, cx + .12, ty + .12);
    const sx = m * .78; for (const z of [.2, .52, .84]) { I.box(sx - .15, .62, sx + .15, 1.9, z, z + .03, T.planks); for (let k = 0; k < 2; k++) if (R() < .85) { const y = .86 + k * .62; I.box(sx - .13, y - .2, sx + .13, y + .2, z + .03, z + .19, T.crate, { fit: true }); I.box(sx - .11, y - .18, sx + .11, y + .18, z + .18, z + .22, T.blooms); } } for (const y of [.62, 1.88]) I.box(sx - .15, y, sx + .15, y + .03, 0, .9, T.beam); S(sx - .15, .6, sx + .15, 1.92); U(sx - m * .1, 1.3, 'l394shelf');
    // 机の上：錆びた園芸バサミと、水のペットボトル
    for (const e of [-1, 1]) { const tx = -m * .6; I.bar([tx + .02, ty - .06 + e * .02, .306], [tx + .14, ty - .06 - e * .02, .306], .008, T.iron); I.bar([tx + .02, ty - .06 + e * .02, .306], [tx - .08, ty - .06 + e * .05, .306], .011, T.beam); } U(tx - m * .06, ty - .06, 'l394shear');
    h.inq0 = I.Q.length; h.bottles = 1 + (R() < .5 ? 1 : 0); h.bq = []; for (let k = 0; k < h.bottles; k++) { const n0 = I.Q.length, bx = tx + m * (.26 - k * .09), by = ty - .04 + k * .07; I.cyl(bx, by, .355, 'z', .027, .055, T.glass, T.glass, 8); I.cyl(bx, by, .425, 'z', .012, .015, T.white, T.white, 6); I.cyl(bx, by, .36, 'z', .0285, .018, T.white, T.white, 8); h.bq.push(I.Q.splice(n0)); } U(tx + m * .24, ty - .06, 'l394water');
    for (let k = 0; k < 16; k++) h.crates.push([(R() - .5) * 1.5, -1.6 + R() * 2.7, .012, (R() * 3) | 0]);                                                 // こぼれた花
    for (const e of [-1, 1]) for (const v of wins) U(e * (hw - .08), v.a, 'l394win', { e, wa: v.a });
  } else {
    // 空っぽの部屋の中央に、上りの階段だけ。天井の四角い穴の先は、どこかの家の中
    for (let k = 0; k < 7; k++) I.box(-.28, -.72 + k * .2, .28, -.52 + k * .2, 0, (k + 1) * .16, T.inner, { col: [206, 190, 170] }); S(-.28, -.72, .28, .68);
    const E = { emit: [1.02, .92, .74] }, zt = 2.1; const q = (v, at, a, b, nn) => I.wall(v, at, a, b, H - .02, zt, nn, T.paper, { step: 9, ...E }); q(true, -X, -.98, .98, [1, 0, 0]); q(true, X, -.98, .98, [-1, 0, 0]); q(false, -.98, -X, X, [0, 1, 0]); q(false, .98, -X, X, [0, -1, 0]); I.flat(-X, -.98, X, .98, zt, -1, T.white, E); I.quad([[-.3, .97, zt - .12], [.06, .97, zt - .12], [.06, .97, H + .16], [-.3, .97, H + .16]], [0, 0, .999, 0, .999, .999, 0, .999], [0, -1, 0], T.win, { emit: [1.2, 1.1, .9] });
    U(0, -.95, 'l394stair');
  }
  // 荒れ地に落ちている麻袋
  const G = l10Kit({ x: s.x, y: s.y, c: 1, s: 0 }, l394Light); for (let k = 0, c = 1 + (R() * 2 | 0); k < c; k++) { const a = da + 3.14 + (k ? 1 : -1) * (.4 + R() * .5), x = Math.cos(a) * 2, y = Math.sin(a) * 2, r = R() * 3; for (let j = 0; j < 3; j++) { const q = r + (R() - .5) * .5, cc = Math.cos(q), ss = Math.sin(q), p = (u, v) => [x + u * cc - v * ss, y + u * ss + v * cc, .012 + j * .022]; G.quad([p(-.36, -.2), p(.36, -.18), p(.34, .2), p(-.35, .19)], [0, 0, .999, 0, .999, .999, 0, .999], [0, 0, 1], T.sack, { col: [200 - j * 6, 200 - j * 6, 200 - j * 6], two: true }); for (const e of [-1, 1]) G.quad([p(-.36, e * .19), p(.36, e * .19), [p(.36, e * .19)[0], p(.36, e * .19)[1], 0], [p(-.36, e * .19)[0], p(-.36, e * .19)[1], 0]], [0, 0, 1, 0, 1, .06, 0, .06], [-ss * e, cc * e, 0], T.sack, { two: true, col: [150, 150, 150] }); } s.uses.push(l394Use(s.x + x, s.y + y, 'l394sack', { site: s })); }
  s.gq = G.Q; h.q = B.Q; h.inq = I.Q; h.dq = []; l394Door(h); s.uses.push(l394Use(...B.wp(0, -hd), 'l394door', { site: s, hut: h }));
}
// 戸：h.door（0 閉 〜 1 開）に合わせて作り直す。外側へ開く
function l394Door(h) {
  const a = -h.door * 1.75, B = l10Kit(h, l394Light), hd = L394.HD, x0 = -.38, c = Math.cos(a) * .76, s = Math.sin(a) * .76, p = (k, z) => [x0 + c * k, -hd + .005 + s * k, z];
  B.quad([p(0, .92), p(1, .92), p(1, .01), p(0, .01)], [0, 0, .999, 0, .999, .999, 0, .999], [s / .76, -c / .76, 0], L394T.door, { two: true }); h.dq = B.Q;
}
// ================= 当たり =================
function l394Blocked(w, x, y) {
  const r = .17, M = L394.M;
  for (const s of w.sites) {
    const dx = l394D(x - M - s.x), dy = l394D(y - M - s.y); if (dx * dx + dy * dy > 64) continue; if (Math.hypot(dx, dy) < s.r + r) return true;
    const h = s.hut, q = l394Loc(h, x, y); if (Math.abs(q[0]) > 1.6 || Math.abs(q[1]) > 2.6) continue;
    for (const b of h.solids) if (q[0] > b[0] - r && q[0] < b[2] + r && q[1] > b[1] - r && q[1] < b[3] + r) return true;
    if (h.door < .6 && Math.abs(q[0]) < .38 + r && Math.abs(q[1] + L394.HD) < .05 + r) return true;
  }
  return false;
}
const l394Loc = (h, x, y) => { const dx = l394D(x - L394.M - h.x), dy = l394D(y - L394.M - h.y); return [dx * h.c + dy * h.s, -dx * h.s + dy * h.c]; };
const l394HutAt = (w, x, y) => { for (const s of w.sites) { const q = l394Loc(s.hut, x, y); if (Math.abs(q[0]) < L394.HW && Math.abs(q[1]) < L394.HD) return s.hut; } return null; };
