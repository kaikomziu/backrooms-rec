// ---------- Level -10000η（SINGULARITY：特異点）の地形 ----------
// 全体は、東（+x）へ下りていく 1 本の管。広間（ゆるい坂）と、急な落ち込み（すべり台）を交互につなぎ、最後は光の無い「深部」へ着く
// ・形は、x ごとの表で持つ：cy・cz 管の中心 / R 太さ / fl 床の平らな所の低さ（1：床も丸い） / bx 角ばり（0：丸い管、1：四角い管） / lt 明るさ / ua 模様の進み / tw 模様のねじれ
// ・snSdf(w, x, y, z)：いちばん近い面までの距離（中が正）。描画（js/render/singular.js）も、すべる動き（js/game/levelm10000.js）も、同じ形を使う
// ・一定の方向にしか重力が無いので、床は必ず下り坂。どこで手を離しても、いつかは深部へ流れ着く
const SN = { ST: 4, HALLS: 4, G: 3.3, DEEP: 50, DRAG: .05 };
const snSin = new Float32Array(1024).map((_, i) => Math.sin(i / 1024 * Math.PI * 2)), snS = a => snSin[(a * 162.97466) & 1023];
// 表を、x の場所でなめらかに読む
const snAt = (T, x) => { let i = x * SN.ST; if (i < 0) i = 0; if (i > T.length - 1.001) i = T.length - 1.001; const k = i | 0; return T[k] + (T[k + 1] - T[k]) * (i - k); };
const snEase = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k);

const snHit = { fl: 0, ao: 0, yy: 0, zz: 0, R: 1 };       // snSdf が残す、当たった所の様子
function snSdf(w, x, y, z) {
  let i = x * 4; if (i < 0) i = 0; if (i > w.nT) i = w.nT; const k = i | 0, f = i - k, A = w.tab, o = k * 8, g = 1 - f;       // 表は 8 つの値を 1 組にして並べてある（読むのを速くするため）
  const yy = y - (A[o] * g + A[o + 8] * f), zz = z - (A[o + 1] * g + A[o + 9] * f), R0 = A[o + 2] * g + A[o + 10] * f, fl = A[o + 3] * g + A[o + 11] * f, bx = A[o + 4] * g + A[o + 12] * f, kx = A[o + 5] * g + A[o + 13] * f, wv = A[o + 6] * g + A[o + 14] * f;
  const ay = yy < 0 ? -yy : yy, az = zz < 0 ? -zz : zz, R = R0 * (1 + .055 * snS(x * .8 + yy * 1.15 + 40) * snS(zz * 1.05 + x * .33 + 60)), wall = R - (Math.sqrt(yy * yy + zz * zz) * (1 - bx) + (ay > az ? ay : az) * bx), flo = zz + fl * R0 - wv * snS(x * .95 + 30) * snS(y * .8 + x * .21 + 30);
  let d = wall < flo ? wall : flo; const e0 = (x - 1.7) / kx, e1 = (w.xEnd - x) / kx; if (e0 < d) d = e0; if (e1 < d) d = e1;
  snHit.fl = flo <= wall ? 1 : 0; snHit.ao = flo < wall ? wall : flo; snHit.yy = yy; snHit.zz = zz; snHit.R = R0; return d * kx;
}
// 床の高さ。横の位置が管の外なら、いちばん端の高さ
function snFloor(w, x, y) {
  const cy = snAt(w.cy, x), cz = snAt(w.cz, x), R = snAt(w.R, x); let lo = cz - R * 1.2, hi = cz - R * .12;
  for (let i = 0; i < 15; i++) { const m = (lo + hi) / 2; if (snSdf(w, Math.max(1.8, Math.min(w.xEnd - .1, x)), y, m) > 0) hi = m; else lo = m; } return hi;
}
// 横へ、どこまで動けるか（中心からの距離）
const snSide = (w, x) => { const b = snAt(w.bx, x), R = snAt(w.R, x); return R * (.87 + b * .06) - .16; };

function buildLevelm10000(seed) {
  const R = mulberry32(seed), rr = (a, b) => a + (b - a) * R(), K = [], halls = [], chutes = [];
  // ---- つなぎ目の表：x, 太さ, 床の低さ, 角ばり, 下りの傾き, 横のずれ, 明るさ, 床の波, ねじれの速さ ----
  let x = 0, side = R() < .5 ? -1 : 1, off = 0; const key = (r, fl, bx, sl, lt, wv, tw) => K.push({ x, r, fl, bx, sl, off, lt, wv, tw });
  for (let i = 0; i < SN.HALLS; i++) {
    const r = i === 0 ? 4 : rr(2.9, 3.7), b = [.5, .12, .75, .2][i], len = i === 0 ? 20 : rr(27, 33), dim = i === 2 ? .8 : 1, h = { x0: x, r }; key(r, .44, b, i === 0 ? .03 : .04, dim, i === 0 ? .05 : .11, .03 * side); x += len; h.x1 = x; halls.push(h); key(r, .46, b, .045, dim, .11, .03 * side);
    // 落ち込み。曲がる向きは交互
    const c = { x0: x, len: i === SN.HALLS - 1 ? 24 : rr(14, 18) }, r1 = rr(1.45, 1.75), sl = rr(.72, .9); x += 4.5; off += side * rr(1.2, 2.2); key(r1 + .5, .9, 0, sl * .8, .9, .02, .1 * side); x += c.len * .5; off -= side * rr(3, 4.6); key(r1, 1, 0, sl, i === SN.HALLS - 1 ? .3 : .66, 0, .16 * side); x += c.len * .5; off += side * rr(1, 2); key(r1 + .3, .9, 0, sl * .75, i === SN.HALLS - 1 ? .03 : .85, 0, .1 * side); x += 5; c.x1 = x; chutes.push(c); side = -side;
  }
  const deep = x; key(2.5, .5, .3, 0, 0, .05, 0); x += SN.DEEP * .4; off += side * 2; key(1.9, .5, .7, 0, 0, .05, 0); x += SN.DEEP * .6; off -= side * 3; key(2.8, .5, .2, 0, 0, .05, 0); const xEnd = x - 1; x += 3; key(2.8, .5, .2, 0, 0, .05, 0);
  const MW = Math.ceil(x), MH = 48, n = Math.ceil(x * SN.ST) + 2, F = () => new Float32Array(n), T = { cy: F(), cz: F(), R: F(), fl: F(), bx: F(), lt: F(), wv: F(), ua: F(), tw: F(), kx: F() };
  const w = createWorld({ name: 'levelm10000', MW, MH, map: new Uint8Array(MW * MH), rand: R, LR: 4, eye: .5, fogK: .036, fog: [0, 0, 0], ambient: 1, lightRadius: 2, lightPower: 0, tex: null, panelFn: () => 0 });
  Object.assign(w, T, { singular: true, noCeil: true, xEnd, deep, halls, chutes, holes: [], ropes: [], eyes: [], sprites: [], meshes: [], nT: n - 2.001, touch: { x: 0, y: 0, z: 0, k: 0 }, veil: true, t: 0 });
  const p1 = rr(0, 6), p2 = rr(0, 6); let j = 0, z = 6, ua = 0, tw = 0;
  for (let i = 0; i < n; i++) {
    const X = i / SN.ST; while (j < K.length - 2 && X >= K[j + 1].x) j++; const a = K[j], b = K[j + 1], k = snEase((X - a.x) / (b.x - a.x)), m = q => a[q] + (b[q] - a[q]) * k, env = Math.min(1, Math.max(0, (X - 8) / 12));
    T.cy[i] = 24 + m('off') + env * (Math.sin(X * .19 + p1) * .7 + Math.sin(X * .083 + p2) * 1.1); T.R[i] = m('r'); T.fl[i] = m('fl'); T.bx[i] = m('bx'); T.lt[i] = m('lt'); T.wv[i] = m('wv'); T.cz[i] = z; z -= m('sl') / SN.ST; tw += m('tw') / SN.ST * 4; T.tw[i] = tw;
  }
  for (let i = 0; i < n; i++) {
    const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), q = SN.ST / (b - a), sy = (T.cy[b] - T.cy[a]) * q, sz = (T.cz[b] - T.cz[a]) * q, sr = (T.R[b] - T.R[a]) * q, s2 = sy * sy + sz * sz; T.kx[i] = 1 / Math.sqrt(1 + (Math.sqrt(s2) + Math.abs(sr)) ** 2 * .92);
    T.ua[i] = ua; ua += 8 / (Math.PI * T.R[i]) * Math.sqrt(1 + s2) / SN.ST;          // 市松模様の 1 マスが、どこでもほぼ正方形になる進み方
  }
  const tab = w.tab = new Float32Array(n * 8); for (let i = 0; i < n; i++) tab.set([T.cy[i], T.cz[i], T.R[i], T.fl[i], T.bx[i], T.kx[i], T.wv[i], 0], i * 8);
  const mid = (h, k) => h.x0 + (h.x1 - h.x0) * k, on = (X, e) => { const y = snAt(T.cy, X) + e * snSide(w, X); return { x: X, y, z: snFloor(w, X, y) }; };

  // ---- 深くへ続く穴：広間の終わりの、曲がり角の手前 ----
  for (const i of [1, 2, 3]) { const e = (R() < .5 ? -1 : 1) * rr(.42, .6), p = on(mid(halls[i], rr(.72, .8)), e); w.holes.push({ ...p, r: rr(.5, .62), to: i + 1 }); }
  // ---- 人影の罠：缶を結んだ縄。横幅の半分ほどをふさぐ（反対側は通れる） ----
  for (const i of [1, 2, 3]) { const s = w.holes[i - 1].y > snAt(T.cy, w.holes[i - 1].x) ? 1 : -1, X = mid(halls[i], rr(.4, .5)), a = on(X, s * .92), b = on(X + rr(-.4, .4), -s * .12); w.ropes.push({ a, b, hit: false, i }); }
  for (const r of w.ropes) snRope(w, r);
  // ---- 目。ふつうは片目、まれに両目 ----
  const eye = (h, k, e, two) => { const X = mid(h, k), y = snAt(T.cy, X) + e * snSide(w, X); for (const s of two ? [-1, 1] : [0]) w.eyes.push({ x: X, y: y + s * 1.25, z: snAt(T.cz, X) - h.r * .06, r: two ? 1.02 : 1.3, a: Math.PI, flip: s > 0, ph: rr(0, 9), blink: 0, bt: rr(3, 7), gx: 0, gy: 0 }); };
  eye(halls[2], .62, 0, false); eye(halls[3], .5, .1, R() < .22);
  // ---- 落ちていた手帳：釘で床に留めてある ----
  { const p = on(9.4, -.3); w.note = p; snNote(w, p); w.sprites.push({ x: p.x, y: p.y, w: .3, h: .3, r: 0, hidden: true, tex: l61Smoke[0], use: 'snnote' }); }
  w.spawn = { x: 4.2, y: snAt(T.cy, 4.2), a: 0 }; return w;
}

// ================= 物の形（すべて白黒） =================
let snTexMemo = null;
function snTex() {
  if (snTexMemo) return snTexMemo; const a = makeFbm(7), b = makeFbm(8), r = k => (rnd() - .5) * k, g = f => withMip(makeTex((x, y) => { const v = f(x, y); return [v, v, v]; }));
  return snTexMemo = { cloth: g((x, y) => 172 + a(x, y) * 26 + ((x + y) & 3 ? 0 : -16) + r(14)), hide: g((x, y) => 164 + b(x, y) * 44 + r(16)), skin: g((x, y) => 190 + a(x, y) * 14 + r(6)), hair: g((x, y) => 130 + Math.sin(x * 1.3 + Math.sin(y * .1) * 2) * 46 + r(40)), plain: g(() => 200 + r(4)), rope: g((x, y) => 180 + ((x + y * 2) % 10 < 4 ? -56 : 10) + r(12)),
    page: g((x, y) => y > 14 && y < 116 && y % 11 < 3 && x > 12 && x < 116 - (y * 37 % 41) && (x * 7 + y * 3) % 9 > 2 ? 90 : 214 + r(8)) };
}
const snLit = (p, n) => .5 + .34 * n[2] - .12 * n[0] + .1 * n[1];       // 光源は無い。どこも明るく、上を向いた面が、わずかに白い
const snGray = Q => { for (const q of Q) { q.cg *= 1.031; q.cb *= 1.111; } return Q; };      // l2Kit は暖かい色の光を掛けるので、灰色に戻す
function snRope(w, o) {
  const T = snTex(), B = l2Kit(w, [], snLit), { a, b } = o, L = Math.hypot(b.x - a.x, b.y - a.y), pt = k => { const x = a.x + (b.x - a.x) * k, y = a.y + (b.y - a.y) * k; return [x, y, snFloor(w, x, y) + .13 - Math.sin(k * Math.PI) * .02]; }, P = []; for (let i = 0; i <= 10; i++) P.push(pt(i / 10)); B.tube(P, .009, T.rope, [150, 150, 150], 5);
  for (const p of [a, b]) { const z = snFloor(w, p.x, p.y); B.lathe([p.x, p.y, z - .03], [0, 0, 1], [[.03, 0], [.026, .2], [.034, .21], [.03, .235], [0, .24]], T.hide, [96, 96, 96], 8); B.tube([[p.x, p.y, z], [p.x + .08, p.y, z]], .008, T.plain, [60, 60, 60], 4); }
  const n = Math.max(3, Math.round(L / .42)); for (let i = 1; i < n; i++) { const p = pt(i / n), t = (i * 37 % 10 - 5) * .03; B.tube([p, [p[0], p[1], p[2] - .035]], .003, T.rope, [120, 120, 120], 4); B.lathe([p[0] + t * .2, p[1], p[2] - .108], [t, t * .5, 1], [[0, 0], [.024, 0], [.026, .004], [.025, .068], [.022, .072], [.021, .07], [0, .066]], T.plain, i & 1 ? [150, 150, 150] : [210, 210, 210], 10); }
  w.meshes.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, r: L, q: snGray(B.Q) });
}
function snNote(w, p) {
  const T = snTex(), B = l2Kit(w, [], snLit), z = p.z + .012, c = Math.cos(.5), s = Math.sin(.5), P = (a, b, h) => [p.x + a * c - b * s, p.y + a * s + b * c, snFloor(w, p.x, p.y) + h], N = [0, 0, 1], q = (a0, b0, a1, b1, h0, h1, t, col, u) => B.quad([P(a0, b0, h0), P(a1, b0, h1), P(a1, b1, h1), P(a0, b1, h0)], u || [0, 0, .99, 0, .99, .99, 0, .99], N, t, col);
  q(-.125, -.09, .125, .09, .01, .01, T.hide, [70, 70, 70]); q(-.115, -.08, 0, .08, .017, .024, T.page, [200, 200, 200]); q(0, -.08, .115, .08, .024, .017, T.page, [200, 200, 200]); B.tube([P(0, 0, .02), P(.01, 0, .06)], .006, T.plain, [60, 60, 60], 5); B.lathe(P(.01, 0, .06), N, [[.016, 0], [.014, .006], [0, .008]], T.plain, [90, 90, 90], 8);
  // そばに落ちた、割れたビデオカメラ
  const C = P(.3, .12, 0), V = (a, b, h) => [C[0] + a * c - b * s, C[1] + a * s + b * c, C[2] + h]; const box = (a0, a1, b0, b1, h0, h1, col) => { const f = (pts, n) => B.quad(pts.map(v => V(...v)), [0, 0, .5, 0, .5, .5, 0, .5], [n[0] * c - n[1] * s, n[0] * s + n[1] * c, n[2]], T.plain, col); f([[a0, b0, h1], [a1, b0, h1], [a1, b1, h1], [a0, b1, h1]], [0, 0, 1]); f([[a0, b0, h1], [a1, b0, h1], [a1, b0, h0], [a0, b0, h0]], [0, -1, 0]); f([[a0, b1, h1], [a1, b1, h1], [a1, b1, h0], [a0, b1, h0]], [0, 1, 0]); f([[a0, b0, h1], [a0, b1, h1], [a0, b1, h0], [a0, b0, h0]], [-1, 0, 0]); f([[a1, b0, h1], [a1, b1, h1], [a1, b1, h0], [a1, b0, h0]], [1, 0, 0]); };
  box(-.09, .07, -.04, .04, .005, .09, [64, 64, 64]); box(-.13, -.06, -.02, .015, .09, .115, [46, 46, 46]); B.lathe(V(.07, 0, .048), [c, s, 0], [[.03, 0], [.034, .01], [.034, .06], [.028, .062], [.024, .05], [0, .046]], T.plain, [90, 90, 90], 12);
  w.meshes.push({ x: p.x, y: p.y, r: .6, q: snGray(B.Q) });
}

// 西部劇のような人影。g：{ x, y, z, a 向き, ph 歩調, run 走りの強さ 0〜1, aim 構え 0〜1, fire 撃った直後 0〜1 }。1 = 3 m
function snMan(w, g) {
  const T = snTex(), B = l2Kit(w, [], snLit), c = Math.cos(g.a), s = Math.sin(g.a), sw = Math.sin(g.ph), lean = .1 * g.run, bob = Math.abs(Math.cos(g.ph)) * .016 * g.run, P = (f, e, h) => { const k = f + h * lean; e *= .87; h *= 1.07; return [g.x + c * k - s * e, g.y + s * k + c * e, g.z + h + bob]; }, U = [c * lean, s * lean, 1], K = v => [v, v, v];
  const COAT = K(112), VEST = K(72), PANT = K(92), BOOT = K(50), SKIN = K(214), HAT = K(88), BEARD = K(84);
  const ball = (p, r, col, t = T.skin) => B.lathe([p[0], p[1], p[2] - r], [0, 0, 1], [[0, 0], [r * .72, r * .3], [r, r], [r * .72, r * 1.7], [0, r * 2]], t, col, 8), limb = (p, q, r0, r1, col, t = T.cloth) => { const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d) || 1; B.lathe(p, d.map(v => v / l), [[r0 * .7, 0], [r0, l * .15], [(r0 + r1) * .5, l * .6], [r1, l * .95], [r1 * .8, l]], t, col, 8); };
  // 脚とブーツ（拍車つき）
  for (const e of [-1, 1]) {
    const f = sw * e * (.09 + .1 * g.run), up = Math.max(0, -Math.cos(g.ph) * e) * (.03 + .1 * g.run), hip = P(0, e * .04, .3), kn = P(f * .55 + .03 + up * .5, e * .046, .165 + up * .6), an = P(f - up * .5, e * .046, .05 + up); limb(hip, kn, .045, .033, PANT); ball(kn, .032, PANT, T.cloth); limb(kn, an, .034, .031, BOOT, T.hide);
    limb(P(f - .028 - up * .5, e * .046, .022 + up), P(f + .072 - up * .5, e * .05, .018 + up), .025, .018, BOOT, T.hide); B.lathe(P(f - .042 - up * .5, e * .046, .035 + up), [-s, c, 0], [[.012, 0], [.012, .003], [0, .004]], T.plain, K(190), 7);
  }
  // 胴：シャツ・ベスト・ベルト。その上に、長いコート
  B.lathe(P(.004, 0, .28), U, [[.042, 0], [.056, .02], [.054, .05], [.058, .13], [.066, .21], [.048, .27], [.026, .285]], T.cloth, VEST, 12); for (let k = 0; k < 4; k++) ball(P(.068 + k * .002, 0, .37 + k * .034), .0045, K(170), T.plain);
  B.tube([P(.044, -.045, .325), P(.056, 0, .322), P(.044, .045, .325)], .011, T.hide, K(30), 5); { const b = P(.066, 0, .322); ball(b, .009, K(200), T.plain); }
  const flap = .03 + .05 * g.run, fly = (h, e) => -.045 - (.5 - h) * (flap * 2.4 + Math.sin(g.ph * 2 + e * 2 + h * 9) * .05 * g.run);      // すそは、うしろへなびく
  const strip = (e0, e1, f0, f1) => { const H = [.53, .44, .34, .24, .13], C = H.map((h, i) => { const o = 1 + i * .1; return [[f0(h, e0), e0 * o], [f1(h, e1), e1 * o]]; }); for (let i = 0; i < 4; i++) { const a = C[i], b = C[i + 1], p = [P(a[0][0], a[0][1], H[i]), P(a[1][0], a[1][1], H[i]), P(b[1][0], b[1][1], H[i + 1]), P(b[0][0], b[0][1], H[i + 1])], u = p[1].map((v, k) => v - p[0][k]), v = p[3].map((q, k) => q - p[0][k]); let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n) || 1; n = n.map(q => q / l); B.quad(p, [0, i * .24, .3, i * .24, .3, i * .24 + .24, 0, i * .24 + .24], n, T.cloth, i & 1 ? K(104) : COAT); B.Q[B.Q.length - 1].two = true; } };
  const back = (h, e) => fly(h, e) - .025, sd = (h, e) => fly(h, e) * .55 + .02, fr = (h, e) => .055 + fly(h, e) * .16 - (.5 - h) * .12 * g.run; strip(-.045, .045, back, back); strip(.045, .092, back, sd); strip(-.092, -.045, sd, back); strip(.092, .056, sd, fr); strip(-.056, -.092, fr, sd);
  B.lathe(P(-.012, 0, .4), U, [[.066, 0], [.072, .05], [.079, .11], [.07, .15], [.036, .175]], T.cloth, COAT, 12); for (const e of [-1, 1]) B.tube([P(.055, e * .03, .54), P(.074, e * .04, .49), P(.07, e * .055, .43)], .013, T.cloth, K(140), 5);      // 襟
  // 首・頭・ひげ・帽子
  limb(P(.004, 0, .54), P(.01, 0, .6), .028, .025, SKIN, T.skin); B.lathe(P(.002, 0, .548), U, [[.044, 0], [.046, .014], [.034, .026]], T.cloth, K(40), 10);
  B.lathe(P(.012, 0, .575), U, [[.018, 0], [.034, .012], [.042, .036], [.044, .062], [.042, .086], [.03, .108], [0, .118]], T.skin, SKIN, 12); B.lathe(P(.02, 0, .565), U, [[.012, 0], [.031, .012], [.0405, .034], [.0395, .046], [.02, .05]], T.hair, BEARD, 12); B.lathe(P(.003, 0, .6), U, [[.03, 0], [.0465, .02], [.0475, .06], [.04, .08]], T.hair, K(48), 10);
  B.quad([P(.052, -.026, .665), P(.052, .026, .665), P(.0585, .024, .618), P(.0585, -.024, .618)], [0, 0, .4, 0, .4, .4, 0, .4], [c, s, 0], T.skin, SKIN); limb(P(.056, 0, .652), P(.066, 0, .632), .005, .008, SKIN, T.skin); for (const e of [-1, 1]) { ball(P(.057, e * .0155, .653), .0062, K(26), T.plain); B.tube([P(.0585, e * .007, .661), P(.0585, e * .025, .6635)], .0034, T.hair, K(40), 4); } B.tube([P(.061, -.017, .619), P(.066, 0, .625), P(.061, .017, .619)], .0055, T.hair, BEARD, 5);
  const brim = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * 6.2832; brim.push([Math.cos(a) * .115, Math.sin(a) * .098, .682 + Math.abs(Math.sin(a)) ** 3 * .03 - Math.max(0, Math.cos(a)) * .012]); } for (let i = 0; i < 16; i++) { const a = brim[i], b = brim[i + 1]; for (const [h, m] of [[.004, 1], [0, -1]]) B.quad([P(.008, 0, .684 + h), P(a[0], a[1], a[2] + h), P(b[0], b[1], b[2] + h), P(.008, 0, .684 + h)], [.5, .5, .1, .1, .4, .1, .5, .5], [0, 0, m], T.hide, HAT); B.Q[B.Q.length - 1].two = true; }
  B.lathe(P(.004, 0, .68), U, [[.052, 0], [.052, .02], [.048, .05], [.042, .072], [.03, .076], [.02, .066], [0, .064]], T.hide, HAT, 14); B.lathe(P(.004, 0, .684), U, [[.0535, 0], [.0535, .014], [.05, .015]], T.hide, K(24), 14);
  // 腕。右手（e = 1）に拳銃
  const A = g.aim, mix = (a, b) => a + (b - a) * A;
  for (const e of [-1, 1]) {
    const r = -sw * e * (.06 + .08 * g.run), sh = P(-.006, e * .088, .535); ball(sh, .034, COAT, T.cloth); let el, wr; if (e > 0) { el = P(mix(r * .4 - .02, .08), mix(.118, .1), mix(.425, .52)); wr = P(mix(r + .05, .2), mix(.105, .055), mix(.36 + .06 * g.run, .572 + g.fire * .03)); } else { el = P(r * .4 - .02, -.12, .425); wr = P(r + .05, -.1, .36 + .08 * g.run); }
    limb(sh, el, .035, .027, COAT); ball(el, .027, COAT, T.cloth); limb(el, wr, .028, .024, COAT); ball(wr, .019, SKIN);
    if (e > 0) { const u = [mix(.35, 1), mix(-.05, -.12), mix(-1, .02 + g.fire * .35)], l = Math.hypot(...u), d = [(c * u[0] - s * u[1]) / l, (s * u[0] + c * u[1]) / l, u[2] / l], Q = k => [wr[0] + d[0] * k, wr[1] + d[1] * k, wr[2] + .018 + d[2] * k]; B.lathe(Q(0), d, [[.009, 0], [.015, .004], [.015, .034], [.008, .036], [.0075, .1], [.005, .101], [0, .096]], T.plain, K(170), 8); limb([wr[0], wr[1], wr[2] + .02], [wr[0] - d[0] * .02, wr[1] - d[1] * .02, wr[2] - .03], .009, .012, K(60), T.hide); g.muz = Q(.11);
      if (g.fire > .72) B.lathe(Q(.1), d, [[.006, 0], [.026, .03], [.012, .07], [0, .11]], T.plain, [200, 200, 200], 6, [4.4, 4.4, 4.4]); }
  }
  return snGray(B.Q);
}
