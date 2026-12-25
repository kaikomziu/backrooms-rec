// ---------- Level 334η（The Blue Room）の絵・家具・地形 ----------
// ・すべてがベリーブルーのガムで出来た小部屋。3×3 マスの部屋が 5×5 並び、曲がり方のばらばらな通路でつながる。端は反対側へつながる（35 マスで一周）
// ・地図は一周ぶんの外側に 14 マスずつ、同じ物の写しを持つ。真ん中から出たら 35 マス戻す（game/level334.js の l34Wrap）
// ・絵は灰色で作る。青紫にするのは render/berry.js
// ・家具は L34O が形を作る。長さはメートル（1 マス = 3 m。部屋に合わせて、全体を 1.15 倍で置く：L34.K）で、P(a, d, z)：d は正面の向き / a は横 / z は高さ
const L34 = { P: 35, M: 14, S: 7, N: 5, K: 1.15 / 3 }, T_L34BACK = 140, L34NV = [[-1, 0], [1, 0], [0, -1], [0, 1]];
let L34T = null;
function l34Tex() {
  if (L34T) return L34T; const R = mulberry32(3340), f1 = makeFbm(4), f2 = makeFbm(6), T = L34T = {}, mk = f => withMip(makeTex(f)), g3 = v => [v, v, v], nz = k => (R() - .5) * k, dim = t => ({ ...t, r: t.r.map(v => v * .918), g: t.g.map(v => v * .918), b: t.b.map(v => v * .918) });
  // 壁：なめらかなガム。ゆるい縦のひだと、指で押したようなくぼみ
  const wall = (n, door) => { const D = Array.from({ length: n }, () => [R() * 128, 20 + R() * 88, 3 + R() * 4]); return mk((x, y) => {
    let v = 190 + f1(x, y) * 9 + Math.sin(x * .0982 + f1(x, y * .5) * 1.6) * 3.5 + nz(3); for (const [a, b, r] of D) { const dx = Math.min(Math.abs(x - a), 128 - Math.abs(x - a)) * Math.sign(x - a || 1), dy = y - b, d = Math.hypot(dx, dy) / r; if (d < 1.5) v += (dy / r - .15) * 17 * Math.max(0, 1 - d / 1.5); }
    if (y > 119) v -= y === 120 ? 34 : 10; if (door) { const e = Math.min(x - 42, 86 - x), h = y - 28; if (e > -2 && h > -2 && y < 120) { const q = Math.min(Math.abs(e), Math.abs(h)); if ((e < 2 || h < 2) && q < 2) v = q < 1 ? 255 : 226; else if (e > 2 && h > 2) v -= 14 + nz(3); if (Math.hypot(x - 78, y - 76) < 2.6) v = 74; } }
    return g3(v); }); };
  T.wall = [wall(0), wall(3), wall(5)]; T.door = wall(0, true);
  // 継ぎ目からもれる光は、照明に関係なく明るい
  for (const k of ['near', 'far']) { const t = T.door[k], e = new Uint8Array(TS * TS); for (let i = 0; i < e.length; i++) { const x = i % TS, y = i / TS | 0, a = Math.min(Math.abs(x - 42), Math.abs(x - 86)), b = Math.abs(y - 28); if (y < 120 && y > 26 && x > 40 && x < 88 && (a < 2 || b < 2)) e[i] = 245; } t.emit = e; }
  T.floor = mk((x, y) => g3(182 + f1(x, y) * 9 + f2(x, y) * 5 + nz(6))); T.ceil = mk((x, y) => g3(176 + f1(x, y) * 7 + nz(3))); T.mid = { near: dim(T.ceil.near), far: dim(T.ceil.far) };   // mid：部屋の真ん中の天井（描画の明るさの差を打ち消して、灯りが見えないようにする）
  T.gum = mk((x, y) => g3(200 + f1(x, y) * 10 + nz(5))); T.cloth = mk((x, y) => g3(200 + ((x ^ y) & 1 ? 5 : -5) + f1(x, y) * 9 + nz(8))); T.wood = mk((x, y) => g3(200 + Math.sin(y * .4 + f1(x * .3, y) * 5) * 6 + nz(5)));
  T.rug = mk((x, y) => { const e = Math.min(x, y, 127 - x, 127 - y); return g3((e < 3 ? 158 : e < 6 ? 196 : 184) + ((x + y) % 5 < 2 ? 5 : -3) + nz(12)); });
  T.keys = esCv([150, 150, 150], g => { g.fillStyle = '#5c5c5c'; for (let j = 0; j < 5; j++) for (let i = 0; i < 13; i++) g.fillRect(6 + i * 9, 6 + j * 15, 7, 11); g.fillStyle = '#7c7c7c'; g.fillRect(42, 88, 44, 32); });
  T.clock = esCv([206, 206, 206], g => { g.strokeStyle = '#4a4a4a'; g.lineWidth = 6; g.beginPath(); g.arc(64, 64, 58, 0, 7); g.stroke(); g.lineWidth = 3; for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; g.beginPath(); g.moveTo(64 + Math.cos(a) * 46, 64 + Math.sin(a) * 46); g.lineTo(64 + Math.cos(a) * 53, 64 + Math.sin(a) * 53); g.stroke(); } g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(64, 64); g.quadraticCurveTo(78, 70, 74, 92); g.moveTo(64, 64); g.quadraticCurveTo(50, 80, 56, 106); g.stroke(); });   // 針は、溶けて垂れている
  T.cone = mk((x, y) => g3(196 + Math.sin(y * .5) * 6 + nz(5)));
  return T;
}
// 灰色の濃さ
const l34G = v => [v, v, v];

// ---------- 家具 ----------
// C.b 箱 / C.soft 角の丸い箱 / C.tube 棒 / C.lathe 回転体。長さはすべてメートル
const L34O = {
  // 壁いっぱいの大きな本棚：不ぞろいな格子に、本・箱・スピーカー・鉢・円錐の置物
  wallshelf(C) {
    const { b, H, T, q } = C, HW = 2.62, D0 = .02, D = .38, Z = [.08, .5, .93, 1.36, 1.8, 2.24], fr = l34G(118), t = .035;
    b(-HW, D0, 0, HW, D, .08, T.wood, l34G(70)); q([-HW, D0 + .02, 2.24], [HW, D0 + .02, 2.24], [HW, D0 + .02, .08], [-HW, D0 + .02, .08], C.n3, T.gum, l34G(44));
    for (const z of Z) b(-HW, D0, z - t / 2, HW, D, z + t / 2, T.wood, fr, '-d'); for (const e of [-1, 1]) b(e * HW - t / 2, D0, .06, e * HW + t / 2, D, 2.26, T.wood, fr, '-d');
    for (let r = 0; r < 5; r++) {
      const n = 4 + (H(r, 1) * 3 | 0), X = [-HW]; for (let i = 1; i < n; i++) X.push(-HW + (i + (H(r * 9 + i, 2) - .5) * .7) * 2 * HW / n); X.push(HW); const z = Z[r] + t / 2, h = Z[r + 1] - Z[r] - t; let cone = false;
      for (let i = 0; i < n; i++) { const x0 = X[i] + t / 2, x1 = X[i + 1] - t / 2, s = r * 16 + i, k = H(s, 3); if (i) b(X[i] - t / 2, D0, z, X[i] + t / 2, D - .01, z + h, T.wood, fr, '-d-z+z');
        if (k < .56) l34Books(C, x0, x1, .1, D - .04, z, h, s, r < 4); else if (k < .67) { b(x0 + .06, .1, z, Math.min(x1 - .04, x0 + .5), D - .03, z + h * .66, T.gum, l34G(150), '-d-z'); b(x0 + .2, D - .03, z + h * .38, x0 + .34, D - .02, z + h * .46, T.gum, l34G(60)); }
        else if (k < .77) { const m = Math.min(3, (x1 - x0) / .26 | 0); for (let j = 0; j < m; j++) { const c = x0 + .16 + j * .26; b(c - .1, .1, z, c + .1, D - .04, z + .3, T.gum, l34G(j & 1 ? 156 : 128), '-d-z'); for (const [v, w] of [[.19, .066], [.065, .036]]) C.lathe([c, D - .042, z + v], C.n3, [[w, 0], [w * .8, .006], [w * .3, -.012], [0, -.006]], T.gum, l34G(48), 10); } }
        else if (k < .87 || cone) { const c = (x0 + x1) / 2; C.lathe([c, .22, z], [0, 0, 1], [[.05, 0], [.11, .03], [.15, .085], [.14, .1], [.09, .05], [0, .035]], T.gum, l34G(140), 12); }
        else if (k < .95 && x1 - x0 > .5) { cone = true; for (let j = 0; j < 3; j++) C.lathe([x0 + (x1 - x0) * (.24 + j * .26), .22 + (j & 1) * .03, z], [0, 0, 1], [[.062, 0], [.07, .02], [.04, .15 + (j === 1) * .05], [.012, .24 + (j === 1) * .08], [0, .25 + (j === 1) * .08]], T.cone, l34G(150), 10); }
        // のこりは、空いたまま
      }
    }
  },
  // 腰の高さの本棚。上に鉢と箱
  lowshelf(C) {
    const { b, T, H } = C, w = .85, fr = l34G(112); b(-w, .02, 0, w, .38, .05, T.wood, l34G(66)); for (const z of [.05, .43, .82]) b(-w, .02, z, w, .38, z + .035, T.wood, fr, '-d'); for (const x of [-w, -.03, w - .035]) b(x, .02, .05, x + .035, .37, .83, T.wood, fr, '-d'); C.q([-w, .04, .82], [w, .04, .82], [w, .04, .05], [-w, .04, .05], C.n3, T.gum, l34G(40));
    for (let k = 0; k < 4; k++) { const x = k & 1 ? .02 : -w + .05; l34Books(C, x, x + (H(k, 6) < .3 ? .4 : .76), .1, .34, k < 2 ? .085 : .465, .34, k + 90, true); }
    C.lathe([-.5, .2, .855], [0, 0, 1], [[.06, 0], [.14, .04], [.2, .12], [.185, .13], [.12, .06], [0, .045]], T.gum, l34G(146), 14); for (let k = 0; k < 4; k++) C.ball(-.5 + Math.cos(k * 1.7) * .08, .2 + Math.sin(k * 1.7) * .08, .95, .055, T.gum, l34G(120 + k * 14)); b(.2, .1, .855, .56, .32, .99, T.gum, l34G(92), '-z');
  },
  // ボタン留めの一人掛けソファ
  sofa(C) {
    const { soft, T, ball } = C, c = l34G(92), k = l34G(104); for (const a of [-.4, .4]) for (const d of [-.34, .34]) C.lathe([a, d, 0], [0, 0, 1], [[.02, 0], [.03, .1]], T.wood, l34G(40), 8);
    soft(-.48, -.44, .1, .48, .42, .3, .05, T.cloth, c); soft(-.3, -.26, .28, .3, .45, .46, .07, T.cloth, k); soft(-.46, -.48, .28, .46, -.2, .88, .09, T.cloth, c); for (const e of [-1, 1]) soft(e < 0 ? -.52 : .3, -.42, .24, e < 0 ? -.3 : .52, .42, .63, .08, T.cloth, c);
    for (let j = 0; j < 2; j++) for (let i = 0; i < 4 - j; i++) ball(-.27 + j * .09 + i * .18, -.196, .6 + j * .14, .017, T.gum, l34G(34), 6); for (let i = 0; i < 3; i++) ball(-.18 + i * .18, .1, .462, .016, T.gum, l34G(40), 6);
  },
  // 三脚の床置きランプ。w.lit34[base] が真なら、光る
  lamp(C, o) {
    const { T } = C, top = 1.24; for (let k = 0; k < 3; k++) { const a = k * 2.0944 + .5; C.tube([[Math.cos(a) * .05, Math.sin(a) * .05, top], [Math.cos(a) * .33, Math.sin(a) * .33, 0]], .015, T.wood, l34G(74), 6); C.tube([[Math.cos(a) * .19, Math.sin(a) * .19, .62], [Math.cos(a + 2.0944) * .19, Math.sin(a + 2.0944) * .19, .62]], .008, T.wood, l34G(60), 4); }
    C.lathe([0, 0, top - .03], [0, 0, 1], [[.07, 0], [.07, .04], [.02, .06], [.02, .2]], T.gum, l34G(60), 10); C.tube([[.12, .02, top + .02], [.12, .02, top - .26]], .004, T.gum, l34G(150), 4);
    let key = '', Q = []; return { dyn: () => { const on = !!C.w.lit34[o.base], k = on + ',' + o.x + ',' + o.y; if (k !== key) { key = k; const K = C.fresh(), e = on ? [1.32, 1.32, 1.32] : null; K.lathe([0, 0, top], [0, 0, 1], [[.32, 0], [.3, .4]], T.cloth, l34G(on ? 210 : 104), 20, e); K.lathe([0, 0, top + .4], [0, 0, 1], [[.3, 0], [.06, -.01], [0, -.01]], T.cloth, l34G(on ? 220 : 60), 20, e); K.lathe([0, 0, top], [0, 0, -1], [[.32, 0], [.06, -.02], [0, -.02]], T.cloth, l34G(on ? 220 : 46), 20, e); Q = K.Q; } return Q; } };
  },
  // ずれて重なる、箱形の低い机 2 つ。上にノート型の機械と本
  coffee(C) {
    const { b, T, H } = C, box = (a, d, w, e, z, h, v) => { b(a - w, d - e, z + h - .05, a + w, d + e, z + h, T.wood, l34G(v)); b(a - w, d - e, z, a + w, d + e, z + .04, T.wood, l34G(v - 14)); b(a - w, d - e, z + .04, a + w * .1, d + e, z + h - .05, T.wood, l34G(v - 8)); b(a + w * .1, d - e + .02, z + .04, a + w - .03, d + e - .05, z + h - .05, T.gum, l34G(26)); b(a + w - .03, d - e, z + .04, a + w, d + e, z + h - .05, T.wood, l34G(v - 8)); };
    box(.3, -.24, .55, .34, 0, .38, 138); box(-.32, .2, .58, .36, 0, .3, 150); l34Laptop(C, .34, -.26, .38, H(5) < .5 ? .06 : -.05); b(-.54, .1, .3, -.24, .3, .325, T.gum, l34G(64)); b(-.52, .105, .325, -.25, .29, .33, T.gum, l34G(150));
  },
  rug(C) { const { q, T } = C, z = .012; q([-1.55, 1.1, z], [1.55, 1.1, z], [1.55, -1.1, z], [-1.55, -1.1, z], [0, 0, 1], T.rug, l34G(178)); for (const [a, b] of [[[-1.55, 1.1], [1.55, 1.1]], [[1.55, 1.1], [1.55, -1.1]]]) q([...a, z], [...b, z], [...b, 0], [...a, 0], C.n3, T.rug, l34G(130)); },
  // 針金のかごの小机 2 つ
  wire(C) {
    const { T, F } = C, cage = (a, d, r, h) => { const n = 10, p = (k, z, s = 1) => [a + Math.cos(k / n * 6.2832) * r * s, d + Math.sin(k / n * 6.2832) * r * s, z]; C.lathe([a, d, h], [0, 0, 1], [[r * 1.08, 0], [r * 1.08, .018], [0, .019]], T.wood, l34G(150), 18); for (const [z, s] of [[.012, .8], [h * .5, .96]]) F.tube(Array.from({ length: n + 1 }, (_, k) => p(k, z, s)), .006, T.gum, l34G(34), 4); for (let k = 0; k < n; k++) { C.tube([p(k, h), p(k + 1.4, .012, .8)], .006, T.gum, l34G(34), 4); C.tube([p(k, h), p(k - 1.4, .012, .8)], .006, T.gum, l34G(34), 4); } };
    cage(.22, -.16, .25, .5); cage(-.2, .16, .28, .38); for (const [a, d, z, s, v] of [[.16, -.2, .519, .05, 120], [.29, -.17, .519, .055, 96], [.22, -.19, .625, .045, 150]]) C.b(a - s, d - s, z, a + s, d + s, z + s * 2, T.gum, l34G(v));
  },
  pillar(C) { C.b(-.24, 0, 0, .24, .48, 2.605, C.T.gum, l34G(196), '-d-z+z'); },
  // 冷蔵庫。w.fridge[base]：0 閉 / 1 開（なめらかに動く）
  fridge(C, o) {
    const { b, soft, T, ball } = C, W2 = .33, c = l34G(172); b(-W2, 0, .04, -W2 + .04, .58, 1.72, T.gum, c); b(W2 - .04, 0, .04, W2, .58, 1.72, T.gum, c); b(-W2, 0, 1.68, W2, .58, 1.72, T.gum, c); b(-W2, 0, .04, W2, .58, .1, T.gum, l34G(120)); b(-W2 + .04, .02, .1, W2 - .04, .05, 1.2, T.gum, l34G(150)); b(-W2 + .04, 0, 1.19, W2 - .04, .58, 1.23, T.gum, l34G(130)); for (const a of [-.27, .27]) for (const d of [.08, .5]) b(a - .03, d - .03, 0, a + .03, d + .03, .04, T.gum, l34G(40));
    soft(-W2, .58, 1.225, W2, .65, 1.72, .025, T.gum, l34G(184)); C.tube([[.24, .65, 1.3], [.24, .69, 1.32], [.24, .69, 1.48], [.24, .65, 1.5]], .012, T.gum, l34G(90), 6, .02);
    for (const z of [.46, .82]) b(-W2 + .04, .05, z, W2 - .04, .52, z + .014, T.gum, l34G(186)); for (const [a, d, z, r] of [[-.17, .3, .1, .075], [.0, .34, .1, .08], [.17, .3, .1, .07]]) ball(a, d, z + r * .9, r, T.gum, l34G(140)); soft(-.2, .16, .475, .04, .44, .56, .03, T.gum, l34G(170)); C.lathe([.17, .3, .475], [0, 0, 1], [[.05, 0], [.05, .16], [.02, .22], [.02, .27], [0, .27]], T.gum, l34G(120), 10); C.lathe([-.1, .3, .835], [0, 0, 1], [[.1, 0], [.12, .06], [.11, .065], [0, .03]], T.gum, l34G(150), 12); for (let k = 0; k < 3; k++) ball(-.14 + k * .045, .28 + (k & 1) * .05, .9, .035, T.gum, l34G(110)); soft(.08, .2, .835, .24, .4, 1.02, .02, T.gum, l34G(160));
    let key = '', Q = []; return { dyn: () => { const s = C.w.fridge[o.base] || 0, k = s.toFixed(3) + ',' + o.x + ',' + o.y; if (k !== key) { key = k; const K = C.fresh(), an = s * 1.75, ca = Math.cos(an), sa = Math.sin(an), tr = (a, d) => { const x = W2 - a, y = d - .58; return [W2 - (x * ca - y * sa), .58 + x * sa + y * ca]; }; K.warp = tr; K.panel(-W2, .58, .1, W2, .65, 1.2, T.gum, l34G(184)); K.panel(-.27, .65, .84, -.24, .69, 1.1, T.gum, l34G(90)); K.panel(-W2 + .05, .5, .4, W2 - .06, .58, .43, T.gum, l34G(150)); K.panel(-W2 + .05, .5, .74, W2 - .06, .58, .77, T.gum, l34G(150)); Q = K.Q; } return Q; } };
  },
  // 流し台と戸棚
  counter(C) {
    const { b, T } = C, w = .95; b(-w, .02, 0, w, .52, .08, T.gum, l34G(50)); b(-w, 0, .08, w, .56, .84, T.wood, l34G(150)); for (let k = 0; k < 4; k++) { const a = -w + .02 + k * .475; b(a, .56, .12, a + .435, .575, .8, T.wood, l34G(164)); b(a + (k & 1 ? .04 : .37), .575, .6, a + (k & 1 ? .06 : .39), .6, .72, T.gum, l34G(60)); }
    for (const [x0, y0, x1, y1] of [[-w - .02, 0, -.62, .6], [-.08, 0, w + .02, .6], [-.62, 0, -.08, .1], [-.62, .5, -.08, .6]]) b(x0, y0, .84, x1, y1, .89, T.gum, l34G(184)); b(-.62, .1, .845, -.08, .5, .85, T.gum, l34G(70)); C.tube([[-.35, .06, .88], [-.35, .06, 1.16], [-.35, .27, 1.16], [-.35, .27, 1.08]], .016, T.gum, l34G(120), 7, .05); C.ball(-.24, .06, .92, .03, T.gum, l34G(100));
    b(-w, 0, 1.5, w, .32, 2.1, T.wood, l34G(150)); for (let k = 0; k < 4; k++) { const a = -w + .02 + k * .475; b(a, .32, 1.52, a + .435, .335, 2.08, T.wood, l34G(164)); } C.lathe([.35, .3, .89], [0, 0, 1], [[.1, 0], [.12, .04], [.12, .16], [.1, .19], [.03, .2], [0, .22]], T.gum, l34G(110), 14); C.tube([[.47, .3, .97], [.56, .3, 1.02], [.6, .3, 1.1]], .014, T.gum, l34G(110), 6); for (let k = 0; k < 4; k++) C.lathe([.72, .28, .89 + k * .018], [0, 0, 1], [[.06, 0], [.11, .016], [0, .017]], T.gum, l34G(150 - k * 8), 14);
  },
  // 食卓。いすは別に置く
  table(C) { const { b, T } = C; b(-.65, -.42, .7, .65, .42, .74, T.wood, l34G(150)); b(-.58, -.35, .62, .58, .35, .7, T.wood, l34G(110)); for (const a of [-.58, .58]) for (const d of [-.35, .35]) b(a - .03, d - .03, 0, a + .03, d + .03, .66, T.wood, l34G(96)); for (const e of [-1, 1]) { C.lathe([e * .3, e * .16, .74], [0, 0, 1], [[.08, 0], [.13, .018], [.12, .02], [0, .008]], T.gum, l34G(176), 16); C.lathe([e * .08, e * .22, .74], [0, 0, 1], [[.03, 0], [.036, .09], [.03, .09], [.026, .015], [0, .015]], T.gum, l34G(120), 10); } C.lathe([0, 0, .74], [0, 0, 1], [[.04, 0], [.07, .06], [.03, .15], [.04, .2], [.03, .2], [0, .1]], T.gum, l34G(84), 12); },
  chair(C, o) {
    const K = o.tip ? C.tipped() : C, { T } = C, c = l34G(104); for (const a of [-.19, .19]) { K.b(a - .02, .16, 0, a + .02, .2, .44, T.wood, l34G(84)); K.b(a - .02, -.2, 0, a + .02, -.16, .9, T.wood, l34G(84)); } K.b(-.22, -.21, .43, .22, .22, .48, T.wood, c); for (const z of [.6, .72, .84]) K.b(-.17, -.195, z, .17, -.17, z + .06, T.wood, c);
  },
  desk(C) { const { b, T, H } = C; b(-.7, .04, .7, .7, .68, .74, T.wood, l34G(150)); b(-.68, .06, 0, -.64, .66, .7, T.wood, l34G(100)); b(.26, .06, .06, .68, .64, .7, T.wood, l34G(116)); for (let k = 0; k < 3; k++) { b(.28, .64, .1 + k * .2, .66, .655, .28 + k * .2, T.wood, l34G(150)); C.ball(.47, .665, .19 + k * .2, .018, T.gum, l34G(50), 6); } l34Laptop(C, -.12, .32, .74, 0); for (let k = 0; k < 3; k++) b(-.58 + k * .012, .2, .74 + k * .035, -.38 + k * .008, .46, .772 + k * .035, T.gum, l34G(70 + k * 34)); C.lathe([.5, .3, .74], [0, 0, 1], [[.036, 0], [.04, .1], [.034, .1], [.03, .01], [0, .01]], T.gum, l34G(110), 10); for (let k = 0; k < 3; k++) C.tube([[.5, .3, .76], [.48 + k * .03, .29 + k * .015, .92 - k * .01]], .005, T.gum, l34G(60 + k * 40), 4); },
  clock(C) { C.lathe([0, 0, 1.95], C.n3, [[.2, 0], [.2, .04], [.17, .045]], C.T.gum, l34G(70), 20); C.disc(0, .046, 1.95, .175, C.T.clock); },
  bed(C) { const { b, soft, T } = C; b(-.75, .02, .1, .75, .1, .95, T.wood, l34G(84)); b(-.72, .1, .14, .72, 2.05, .3, T.wood, l34G(90)); for (const a of [-.66, .66]) for (const d of [.16, 1.98]) b(a - .035, d - .035, 0, a + .035, d + .035, .14, T.wood, l34G(50)); soft(-.7, .1, .29, .7, 2.03, .52, .06, T.cloth, l34G(182)); soft(-.73, .72, .33, .73, 2.06, .56, .06, T.cloth, l34G(128)); soft(-.73, .62, .5, .73, .84, .58, .035, T.cloth, l34G(188)); for (const e of [-1, 1]) soft(e * .33 - .27, .16, .5, e * .33 + .27, .54, .64, .06, T.cloth, l34G(196)); },
  nightstand(C) { const { b, T } = C; b(-.22, .02, .08, .22, .4, .5, T.wood, l34G(118)); b(-.24, .01, .5, .24, .42, .53, T.wood, l34G(150)); for (const z of [.12, .31]) { b(-.19, .4, z, .19, .412, z + .16, T.wood, l34G(146)); C.ball(0, .42, z + .08, .015, T.gum, l34G(50), 6); } for (const a of [-.18, .18]) for (const d of [.06, .36]) b(a - .02, d - .02, 0, a + .02, d + .02, .08, T.wood, l34G(50)); l34Radio(C, 0, .2, .53); },
  wardrobe(C) { const { b, T } = C; b(-.6, .02, 0, .6, .56, .08, T.wood, l34G(56)); b(-.6, .02, .08, .6, .56, 2.05, T.wood, l34G(118)); b(-.63, 0, 2.05, .63, .6, 2.12, T.wood, l34G(146)); for (const e of [0, 1]) { const a = -.58 + e * .59; b(a, .56, .12, a + .57, .575, 2.02, T.wood, l34G(140)); b(a + .08, .575, .24, a + .49, .582, 1, T.wood, l34G(154)); b(a + .08, .575, 1.12, a + .49, .582, 1.9, T.wood, l34G(154)); b(e ? a + .03 : a + .52, .575, 1, e ? a + .05 : a + .54, .61, 1.16, T.gum, l34G(50)); } },
  radio(C) { const { b, T } = C; b(-.35, .02, .5, .35, .38, .54, T.wood, l34G(140)); for (const a of [-.32, .29]) b(a, .04, 0, a + .03, .36, .5, T.wood, l34G(90)); b(-.32, .04, .18, .32, .36, .21, T.wood, l34G(110)); l34Books(C, -.28, .24, .1, .32, .21, .26, 60, false); l34Radio(C, 0, .2, .54); },
  // 額縁：絵は、描かれていない
  picture(C) { const { b, T, H } = C, w = .3 + H(1) * .28, h = .26 + H(2) * .16, z = 1.55; b(-w, .005, z - h, w, .035, z + h, T.wood, l34G(70)); b(-w + .04, .035, z - h + .04, w - .04, .04, z + h - .04, T.cloth, l34G(196), '-d'); if (H(3) < .5) b(-w * .5, .04, z - h * .5, w * .5, .042, z + h * .5, T.cloth, l34G(130), '-d'); },
  // 鉢植え：葉も、同じ色のガム
  plant(C) {
    const { T, H } = C; C.lathe([0, 0, 0], [0, 0, 1], [[.15, 0], [.2, .3], [.215, .3], [.215, .36], [.18, .36], [.17, .32], [0, .32]], T.gum, l34G(140), 14); C.tube([[0, 0, .3], [.02, .01, .8], [-.01, .03, 1.05]], .018, T.wood, l34G(70), 6);
    for (let k = 0; k < 11; k++) { const g = k * 2.4 + H(k) * .5, z = .5 + k * .055, L = .34 + H(k, 2) * .16, c = Math.cos(g), s = Math.sin(g), at = (t, w) => [c * L * t - s * w, s * L * t + c * w, z + Math.sin(t * 2.1) * .2 - t * t * .1]; C.tube([[0, 0, z - .05], at(.25, 0)], .007, T.wood, l34G(70), 4); let p = [.2, .012]; for (const [t, w] of [[.45, .075], [.72, .07], [1, .004]]) { C.q(at(p[0], -p[1]), at(t, -w), at(t, w), at(p[0], p[1]), [0, 0, 1], T.gum, l34G(108 + H(k, 3) * 50)); p = [t, w]; } }
  },
  // 散らかった部屋：床に落ちた本
  mess(C) { for (let k = 0; k < 13; k++) { const a = (C.H(k) - .5) * 1.7, d = (C.H(k, 2) - .5) * 1.1, r = C.H(k, 3) * 6.28, z = k % 4 ? 0 : .04; C.slab(a, d, z, .09 + C.H(k, 4) * .05, .13 + C.H(k, 5) * .03, .03 + C.H(k, 6) * .03, r, C.T.gum, l34G(60 + C.H(k, 7) * 110)); } },
  // 祈る場所：低い台と 3 つの円錐、ひざをつく布（行き先ができたときだけ置く）
  altar(C) { const { b, soft, T } = C; b(-.5, .04, 0, .5, .4, .36, T.wood, l34G(100)); b(-.55, .02, .36, .55, .43, .4, T.wood, l34G(156)); [[-.3, .28], [0, .42], [.3, .28]].forEach(([a, h]) => C.lathe([a, .22, .4], [0, 0, 1], [[.07, 0], [.08, .02], [.04, h * .6], [.012, h * .95], [0, h]], T.cone, l34G(190), 12)); soft(-.3, .62, 0, .3, 1.02, .09, .035, T.cloth, l34G(80)); },
};
// 本の並び。top：上の面も描くか
function l34Books(C, x0, x1, d0, d1, z, h, s, top) {
  const { b, H, T, q } = C; let x = x0 + .01, k = 0; const end = x0 + (x1 - x0) * (.62 + H(s, 11) * .38), lean = H(s, 12) < .4, base = .6 + H(s, 13) * .22;
  while (k < 60) { const w = .03 + H(s, 20 + k) * .032, hh = h * Math.min(.95, base + H(s, 90 + k) * .16), v = 104 + H(s, 160 + k) * 84, c = l34G(H(s, 230 + k) < .12 ? 52 : v); if (x + w > end - .01) break; b(x, d0, z, x + w - .005, d1 - H(s, 300 + k) * .03, z + hh, T.gum, c, top ? '-d-z' : '-d-z+z'); x += w; k++; }
  // 最後の数冊は、斜めに倒れてもたれている
  if (lean && k > 3 && x1 - x > .22) { const n = Math.min(4, (x1 - x - .13) / .045 | 0), hh = h * .7; for (let i = 0; i < n; i++) { const a = x + .004 + i * .045, t = .15, c = l34G(120 + H(s, 400 + i) * 60); q([a, d1 - .01, z + hh], [a + .036, d1 - .01, z + hh - .012], [a + .036 + t, d1 - .01, z], [a + t, d1 - .01, z], C.n3, T.gum, c); q([a, d0, z + hh], [a + .036, d0, z + hh - .012], [a + .036, d1 - .01, z + hh - .012], [a, d1 - .01, z + hh], [0, 0, 1], T.gum, c); } const a = x + .004 + (n - 1) * .045 + .036; q([a, d1 - .01, z + hh - .012], [a, d0, z + hh - .012], [a + .15, d0, z], [a + .15, d1 - .01, z], C.a3(.9, .4), T.gum, l34G(110)); }
}
function l34Laptop(C, a, d, z, sk) { const { b, q, T } = C; b(a - .17, d - .02, z, a + .17, d + .22, z + .014, T.gum, l34G(140)); q([a - .15, d + .02, z + .016], [a + .15, d + .02, z + .016], [a + .15, d + .2, z + .016], [a - .15, d + .2, z + .016], [0, 0, 1], T.keys, l34G(190), true); const t = .07 + sk, y = d - .02; for (const [o, n, c, i] of [[0, C.n3, 150, 0], [.004, C.n3, 22, .012], [-.01, C.n3.map(v => -v), 120, 0]]) q([a - .17 + i, y - t + o + i * .3, z + .23 - i], [a + .17 - i, y - t + o + i * .3, z + .23 - i], [a + .17 - i, y + o - i * .3, z + .014 + i], [a - .17 + i, y + o - i * .3, z + .014 + i], n, T.gum, l34G(c)); }
function l34Radio(C, a, d, z) { const { b, T } = C; C.soft(a - .16, d - .06, z, a + .16, d + .06, z + .18, .02, T.gum, l34G(120)); C.lathe([a - .07, d + .061, z + .09], C.n3, [[.06, 0], [.05, .006], [0, .004]], T.gum, l34G(44), 14); b(a + .02, d + .06, z + .11, a + .14, d + .064, z + .15, T.gum, l34G(190)); for (const k of [.045, .115]) C.lathe([a + k, d + .06, z + .055], C.n3, [[.018, 0], [.016, .016], [0, .016]], T.gum, l34G(170), 8); C.tube([[a + .13, d, z + .17], [a + .22, d, z + .42]], .003, T.gum, l34G(60), 4); }

// ぶつかる範囲（メートル）：[-a, +a, 手前の d, 奥の d]
const L34SOL = { wallshelf: [2.66, 0, .4], lowshelf: [.86, 0, .39], sofa: [.52, -.48, .43], lamp: [.22, -.22, .22], coffee: [.92, -.58, .56], wire: [.46, -.4, .42], pillar: [.25, 0, .49], fridge: [.34, 0, .66], counter: [.97, 0, .6], table: [.64, -.42, .42], chair: [.2, -.2, .2], desk: [.71, 0, .71], bed: [.76, 0, 2.07], nightstand: [.25, 0, .43], wardrobe: [.63, 0, .6], radio: [.36, 0, .39], plant: [.2, -.2, .2], altar: [.55, 0, .43] };
const L34USE = { wallshelf: .4, lowshelf: .38, sofa: 0, lamp: 0, coffee: 0, fridge: .6, counter: .5, desk: .5, bed: 1.2, nightstand: .4, wardrobe: .55, radio: .35, altar: .7 };

// 1 つの家具を組み立てる
function l34Make(w, o) {
  const T = l34Tex(), m = L34.K, n = o.n, lamps = l2LampsNear(w, o.x, o.y, 2).map(l => [l[0], l[1], .97, 1]); for (const g of w.glow34()) if (Math.hypot(g[0] - o.x, g[1] - o.y) < 2.4 && !(o.kind === 'lamp')) lamps.push([g[0], g[1], .46, .8]);
  const lit = (p, v) => { const s = sampleL(w, w.lmap, Math.max(.1, Math.min(w.MW - .1, p[0] + v[0] * .06)), Math.max(.1, Math.min(w.MH - .1, p[1] + v[1] * .06))) * 1.2; let k = .5 + .2 * v[2]; for (const l of lamps) { const dx = l[0] - p[0], dy = l[1] - p[1], dz = l[2] - p[2], d2 = dx * dx + dy * dy + dz * dz + .02, c = (dx * v[0] + dy * v[1] + dz * v[2]) / Math.sqrt(d2); if (c > 0) k += c * .55 * l[3] / (1 + d2 * .3); } return s * k * (p[2] < .12 && v[2] < .5 ? .6 + p[2] * 3.3 : 1); };
  const P = (a, d, z) => [o.x + (n[0] * d - n[1] * a) * m, o.y + (n[1] * d + n[0] * a) * m, z * m], V = (a, d, z = 0) => [n[0] * d - n[1] * a, n[1] * d + n[0] * a, z];
  // メートルで書ける道具一式。K：面をためる所 / warp：(a, d) をずらす関数（開く扉） / pt：点の置き方（倒れた椅子）
  const kit = K => {
    const S = { Q: K.Q, w, T, o, n3: V(0, 1), a3: (a, z) => V(a, 0, z), H: (a, b = 0) => l2Hash(o.base * 1.7 + a * 7.31, w.seedK, b), warp: null };
    S.q = (a, b, c, d, v, t, col, fit) => { K.quad([P(...a), P(...b), P(...c), P(...d)], fit ? [0, 0, .999, 0, .999, .999, 0, .999] : t === T.rug ? [0, 0, .999, 0, .999, .999, 0, .999] : [a[0], -a[2] + a[1], b[0], -b[2] + b[1], c[0], -c[2] + c[1], d[0], -d[2] + d[1]], v, t, col); K.Q[K.Q.length - 1].two = true; };
    S.b = (a, d, z, a2, d2, z2, t, col, skip = '') => {      // 向きは家具から見たもの：-a +a -d +d -z +z
      const f = (s, v, p) => { if (!skip.includes(s)) K.quad(p.map(e => P(...e)), [p[0][0] + p[0][1], -p[0][2], p[1][0] + p[1][1], -p[1][2], p[2][0] + p[2][1], -p[2][2], p[3][0] + p[3][1], -p[3][2]], v, t, col); };
      f('+d', V(0, 1), [[a, d2, z2], [a2, d2, z2], [a2, d2, z], [a, d2, z]]); f('-d', V(0, -1), [[a, d, z2], [a2, d, z2], [a2, d, z], [a, d, z]]); f('-a', V(-1, 0), [[a, d, z2], [a, d2, z2], [a, d2, z], [a, d, z]]); f('+a', V(1, 0), [[a2, d, z2], [a2, d2, z2], [a2, d2, z], [a2, d, z]]);
      const h = (s, v, y) => { if (!skip.includes(s)) K.quad([P(a, d, y), P(a2, d, y), P(a2, d2, y), P(a, d2, y)], [a, d, a2, d, a2, d2, a, d2], v, t, col); }; h('+z', [0, 0, 1], z2); h('-z', [0, 0, -1], z);
    };
    S.lathe = (c, ax, pr, t, col, seg, e) => K.lathe(P(...c), ax, pr.map(([r, h]) => [r * m, h * m]), t, col, seg, e); S.tube = (ps, r, t, col, seg = 5, bend) => K.tube(ps.map(p => P(...p)), r * m, t, col, seg, bend === undefined ? 0 : bend * m); S.ball = (a, d, z, r, t, col, seg = 9) => l33Ball(K, P(a, d, z), r * m, t, col, 1, seg);
    // 角の丸い箱。r：丸み
    S.soft = (a0, d0, z0, a1, d1, z1, r, t, col) => {
      const ring = (z, i) => { const p = [], v = []; for (let c = 0; c < 4; c++) for (let j = 0; j < 3; j++) { const g = (c + j / 2) * Math.PI / 2, x = Math.cos(g), y = Math.sin(g), cx = c === 0 || c === 3 ? a1 - r : a0 + r, cy = c < 2 ? d1 - r : d0 + r; p.push([cx + x * (r - i), cy + y * (r - i), z]); v.push([x, y]); } return [p, v]; }, L = [[z0, r * .7, -.8], [z0 + r * .3, r * .28, -.6], [z0 + r, 0, 0], [z1 - r, 0, 0], [z1 - r * .3, r * .28, .6], [z1, r * .8, .92]], G = L.map(([z, i]) => ring(z, i));
      for (let k = 0; k + 1 < L.length; k++) for (let j = 0; j < 12; j++) { const h = (j + 1) % 12, A = G[k + 1][0], B = G[k][0], v = (q, s) => { const u = G[0][1][q], c = Math.sqrt(1 - s * s); return V(u[0] * c, u[1] * c, s); }, s1 = L[k + 1][2], s0 = L[k][2], u = p => p[0] + p[1]; K.quad([P(...A[j]), P(...A[h]), P(...B[h]), P(...B[j])], [u(A[j]), -A[j][2], u(A[h]), -A[h][2], u(B[h]), -B[h][2], u(B[j]), -B[j][2]], v(j, (s0 + s1) / 2), t, col, [v(j, s1), v(h, s1), v(h, s0), v(j, s0)]); K.Q[K.Q.length - 1].two = true; }
      const A = G[5][0]; for (let j = 0; j < 5; j++) { const p = [A[j], A[j + 1], A[10 - j], A[11 - j]]; K.quad(p.map(e => P(...e)), p.flatMap(e => [e[0], e[1]]), [0, 0, 1], t, col); }
    };
    // 開く扉の板：warp で (a, d) を回してから置く
    S.panel = (a, d, z, a2, d2, z2, t, col) => { const c = [[a, d], [a2, d], [a2, d2], [a, d2]].map(p => S.warp(...p)), mid = [(c[0][0] + c[2][0]) / 2, (c[0][1] + c[2][1]) / 2]; for (let k = 0; k < 4; k++) { const p = c[k], q = c[(k + 1) % 4], x = q[1] - p[1], y = p[0] - q[0], l = Math.hypot(x, y) || 1, s = ((p[0] + q[0]) / 2 - mid[0]) * x + ((p[1] + q[1]) / 2 - mid[1]) * y > 0 ? 1 : -1, u = k & 1 ? .07 : .6; K.quad([P(...p, z2), P(...q, z2), P(...q, z), P(...p, z)], [0, -z2, u, -z2, u, -z, 0, -z], V(x / l * s, y / l * s), t, col); } for (const [y, v] of [[z2, 1], [z, -1]]) K.quad(c.map(p => P(...p, y)), [0, 0, .6, 0, .6, .07, 0, .07], [0, 0, v], t, col); };
    // 向きの自由な板（床に落ちた本）
    S.slab = (a, d, z, w2, d2, h, r, t, col) => { const c = Math.cos(r), s = Math.sin(r), k = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => [a + x * w2 * c - y * d2 * s, d + x * w2 * s + y * d2 * c]), v = [[s, -c], [c, s], [-s, c], [-c, -s]]; K.quad(k.map(p => P(...p, z + h)), [0, 0, .2, 0, .2, .3, 0, .3], [0, 0, 1], t, col); for (let i = 0; i < 4; i++) K.quad([P(...k[i], z + h), P(...k[(i + 1) % 4], z + h), P(...k[(i + 1) % 4], z), P(...k[i], z)], [0, 0, .2, 0, .2, .04, 0, .04], V(...v[i]), t, i === 1 ? col : l34G(150)); };
    S.disc = (a, d, z, r, t) => { const g = 10, pt = k => [a - Math.cos(k) * r, d, z + Math.sin(k) * r], uv = k => [.5 + Math.cos(k) * .49, .5 - Math.sin(k) * .49]; for (let k = 0; k < g * 2; k += 2) { const A = [k, k + 1, k + 2].map(i => i / g * Math.PI); K.quad([P(a, d, z), ...A.map(e => P(...pt(e)))], [.5, .5, ...A.flatMap(uv)], V(0, 1), t, l34G(200)); K.Q[K.Q.length - 1].two = true; } };
    // 後ろへ倒れた椅子：(a, d, z) → (a, .3 - z, d + .2)
    S.tipped = () => ({ b: (a, d, z, a2, d2, z2, t, col) => S.b(a, .3 - z2, d + .21, a2, .3 - z, d2 + .21, t, col) });
    return S;
  };
  const fresh = () => kit(l2Kit(w, lamps, lit)), B = fresh(), F = fresh(); B.F = F; B.fresh = fresh; const r = L34O[o.kind](B, o);
  return { q: B.Q, fine: F.Q, dyn: r && r.dyn ? { x: o.x, y: o.y, r: .6, far: 16, q: [], dyn: r.dyn } : null };
}

// ---------- 地形 ----------
// 部屋と部屋を結ぶ通路の通り道。c：曲がる位置（部屋のふちから何マス目か）
function l34Path(A, B, a, k) {
  const p = [], put = (u, v) => p.push(a ? [u, v] : [v, u]), u0 = (a ? A.x : A.y) + 3, u1 = (a ? B.x : B.y) - 1, v0 = (a ? A.y : A.x) + 1, v1 = (a ? B.y : B.x) + 1, c = u0 + 1 + k % Math.max(1, u1 - u0 - 1); for (let u = u0; u <= c; u++) put(u, v0); for (let v = Math.min(v0, v1); v <= Math.max(v0, v1); v++) put(c, v); for (let u = c; u <= u1; u++) put(u, v1);
  // まっすぐになるときは、横へ 1 マスふくらませて、先が見えないようにする
  if (v0 === v1 && u1 - u0 >= 4) { const s = k & 4 ? 1 : -1; p.length = 0; put(u0, v0); put(u0 + 1, v0); for (let u = u0 + 1; u < u1; u++) put(u, v0 + s); put(u1 - 1, v0); put(u1, v0); }
  return p;
}
function buildLevel334(seed) {
  const R = mulberry32(seed + 334), T = l34Tex(), { P, M, S, N } = L34, ri = n => R() * n | 0, wr = v => ((v % P) + P) % P, at = (x, y) => wr(y) * P + wr(x), mix = a => { for (let k = a.length - 1; k > 0; k--) { const t = ri(k + 1); [a[k], a[t]] = [a[t], a[k]]; } return a; };
  // ---- 部屋の位置（1 マスまでずれる）と、つなぎ方 ----
  const rooms = []; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) rooms.push({ id: j * N + i, i, j, x: i * S + ri(2), y: j * S + ri(2), open: [0, 0, 0, 0], deg: 0 }); for (const r of rooms) { r.cx = r.x + 1.5; r.cy = r.y + 1.5; }
  const id = (i, j) => (j + N) % N * N + (i + N) % N, up = rooms.map((_, k) => k), root = k => up[k] === k ? k : (up[k] = root(up[k])), ed = [], edges = []; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) ed.push([i, j, 1], [i, j, 0]);
  for (const [i, j, a] of mix(ed)) { const p = rooms[id(i, j)], q = rooms[id(i + a, j + 1 - a)], u = root(p.id), v = root(q.id); if (u === v && (R() > .4 || p.deg > 2 || q.deg > 2)) continue; up[u] = v; p.open[a ? 0 : 2] = 1; q.open[a ? 1 : 3] = 1; p.deg++; q.deg++; edges.push({ p, q: { x: q.x + (a && i === N - 1 ? P : 0), y: q.y + (!a && j === N - 1 ? P : 0) }, a, k: ri(64) }); }
  const paint = () => { const b = new Uint8Array(P * P).fill(T_WALL); for (const r of rooms) for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) b[at(r.x + x, r.y + y)] = 0; for (const e of edges) { e.cells = l34Path(e.p, e.q, e.a, e.k); for (const [x, y] of e.cells) b[at(x, y)] = 0; } for (const d of backs) b[d.c] = T_L34BACK; return b; };
  // ---- 来た扉（Level 333η へ）：着く部屋と、もう 1 部屋 ----
  const backs = [], free = r => [0, 1, 2, 3].filter(d => !r.open[d]), first = mix(rooms.filter(r => r.deg <= 2))[0] || rooms[0], far = mix(rooms.filter(r => r !== first && r.deg <= 2)).sort((a, b) => dist2(b) - dist2(a))[0]; function dist2(r) { const f = v => Math.min(v, N - v); return f(Math.abs(r.i - first.i)) + f(Math.abs(r.j - first.j)); }
  for (const r of [first, far]) if (r) { const f = free(r), d = f[ri(f.length)], n = L34NV[d], x = Math.floor(r.cx - n[0] * 2), y = Math.floor(r.cy - n[1] * 2); r.back = d; backs.push({ r, x, y, n, d, c: at(x, y) }); }
  // ---- 家具：いちばん広い壁（出入口の無い側）を背にして、部屋の種類ごとに並べる ----
  const objs = [], kinds = mix(['living', 'living', 'living', 'living', 'living', 'living', 'living', 'living', 'living', 'living', 'kitchen', 'kitchen', 'kitchen', 'kitchen', 'kitchen', 'study', 'study', 'study', 'study', 'study', 'bed', 'bed', 'bed', 'bed', 'bed']); let shrine = l20Has('Level 63 η');
  for (const r of rooms) {
    const f = free(r).filter(d => d !== r.back), side = f.length ? f[ri(f.length)] : -1, n = L34NV[side < 0 ? ri(4) : side], u = [-n[1], n[0]], kind = r === first ? 'living' : side < 0 ? 'corner' : kinds[r.id], mess = r !== first && R() < .12; r.kind = kind; r.n = n;
    // a：横（メートル、中心から） / d：背の壁からの距離 / rot：0 正面 1 左を向く 2 壁を向く 3 右を向く
    const put = (k, a, d, rot = 0, o) => { const nn = [n, u, [-n[0], -n[1]], [-u[0], -u[1]]][rot]; const q = { kind: k, x: r.cx + (u[0] * a + n[0] * (d - 4.5)) / 3, y: r.cy + (u[1] * a + n[1] * (d - 4.5)) / 3, n: nn, base: objs.length, room: r.id, ...o }; objs.push(q); return q; };
    const g = R() < .5 ? 1 : -1, lamp = (a, d) => put('lamp', a, d);
    if (kind === 'living') { const s = r === first ? 1 : g; put('wallshelf', 0, 0); for (const e of [-1, 1]) put('pillar', e * 3.68, 0); put('rug', -s * .1, 3.1); put('coffee', 0, 2.9); put('sofa', s * 2.45, 2.55, s > 0 ? 3 : 1); lamp(s * 3.45, 1.45); put('wire', -s * 1.85, 3.2); put('lowshelf', -s * 4.48, 1.35, s > 0 ? 1 : 3); if (R() < .4) put('chair', s * .3, 5, 2); }
    else if (kind === 'kitchen') { put('counter', g * .3, 0); put('fridge', -g * 1.25, 0); put('table', 0, 4.1); put('chair', -1.08, 4.1, 1); put('chair', 1.08, 4.1, 3, mess ? { tip: 1 } : {}); if (R() < .6) put('radio', g * 2.6, 0); else put('lowshelf', g * 2.6, 0); if (R() < .5) lamp(-g * 3.6, .8); put('clock', -g * 2.6, 0); put('picture', g * 2.7, 0); if (R() < .5) put('plant', g * 4, .55); }
    else if (kind === 'study') { put('desk', 0, 0); put('chair', -.15, 1.32, 2, mess ? { tip: 1 } : {}); put('clock', .1, 0); put('lowshelf', g * 2.2, 0); lamp(-g * 1.5, .6); put('sofa', -g * 2.9, 2.6, g > 0 ? 1 : 3); put('radio', -g * 2.7, 0); put('rug', 0, 3.7); if (R() < .6) put('coffee', 0, 3.6); put('picture', g * 2.2, 0); put('plant', g * 3.95, .55); }
    else if (kind === 'bed') { put('bed', 0, 0); put('nightstand', g * 1.35, 0); put('wardrobe', -g * 2.3, 0); lamp(g * 2.3, .6); put('rug', 0, 3.2); if (R() < .6) put('sofa', g * 3.2, 2, g > 0 ? 3 : 1); put('picture', 0, 0); put('plant', -g * 3.9, .55); }
    else { put('sofa', g * 3.3, 1.1); lamp(-g * 3.7, .8); put('wire', -g * 3.2, 7.7); put('rug', 0, 4.5); put('plant', g * 3.8, 8); }
    if (mess) put('mess', (R() - .5) * 1.6, 5.8); if (shrine && kind === 'study') { shrine = false; const e = free(r).find(d => d !== side && d !== r.back); if (e !== undefined) { const v = L34NV[e]; objs.push({ kind: 'altar', x: r.cx - v[0] * 1.5, y: r.cy - v[1] * 1.5, n: v, base: objs.length, room: r.id }); } else shrine = true; }
  }
  // ---- 地図を広げる ----
  const MW = P + M * 2, map = new Uint8Array(MW * MW), var2 = new Uint8Array(P * P); for (let i = 0; i < var2.length; i++) var2[i] = R() < .72 ? 0 : R() < .6 ? 1 : 2;
  const spread = () => { const b = paint(); for (let y = 0; y < MW; y++) for (let x = 0; x < MW; x++) map[y * MW + x] = x && y && x < MW - 1 && y < MW - 1 ? b[at(x - M, y - M)] : T_WALL; }; spread();
  const centre = new Set(rooms.map(r => at(r.x + 1, r.y + 1))), w = createWorld({ name: 'level334', MW, MH: MW, map, rand: R, LR: 5, fogK: .03, eye: .5, fog: [70, 70, 70], ambient: .56, damp: 0, lightRadius: 3, lightPower: 1.5, ceilStainRate: 0, tex: { walls: T.wall, floor: T.floor, floors: [T.floor, T.floor], ceil: [T.ceil], light: T.mid, deadLight: T.mid, doors: { [T_L34BACK]: T.wall[0] } }, floorVarFn: () => 0, panelFn: (x, y) => centre.has(at(x - M, y - M)) ? 2 : 0 });
  for (let y = 0; y < MW; y++) for (let x = 0; x < MW; x++) w.wallVar[y * MW + x] = var2[at(x - M, y - M)];
  // ---- 家具の写しと、ぶつかる範囲（一周ぶんだけ持つ）----
  const sprites = [], solids = []; w.lit34 = {}; w.fridge = {}; w.fridgeTo = {}; w.eaten = {}; w.seedK = seed % 991; w.lazy = [];
  for (const o of objs) {
    const s = L34SOL[o.kind], u = [-o.n[1], o.n[0]]; if (s) { const [h, a, b] = s, q = (e, d) => [o.x + (o.n[0] * d + u[0] * e) * L34.K, o.y + (o.n[1] * d + u[1] * e) * L34.K], c = q(-h, a), e = q(h, b); solids.push({ k: o.kind, x0: Math.min(c[0], e[0]), y0: Math.min(c[1], e[1]), x1: Math.max(c[0], e[0]), y1: Math.max(c[1], e[1]) }); }
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const x = o.x + M + (i - 1) * P, y = o.y + M + (j - 1) * P; if (x < 0 || y < 0 || x > MW || y > MW) continue; const c = { ...o, x, y }, rr = o.kind === 'wallshelf' ? 1.15 : o.kind === 'bed' ? 1 : .75, p = { x, y, r: rr, far: 18, q: [], on: () => true, o: c, fine: { x, y, r: rr, far: 7, q: [] } }; p.make = () => l34Make(w, c); w.lazy.push(p); const e = L34USE[o.kind]; if (e !== undefined) for (const l of o.kind === 'wallshelf' ? [-1.8, -.6, .6, 1.8] : [0]) sprites.push({ x: x + (o.n[0] * e + u[0] * l) * L34.K, y: y + (o.n[1] * e + u[1] * l) * L34.K, z: 0, h: .1, w: .1, use: 'l34obj', o: o.kind, base: o.base, n: o.n, hidden: true, noShadow: true }); }
  }
  const sb = v => wr(v - M); w.blockFn = (x, y, r) => { const X = sb(x), Y = sb(y), q = r * .8; for (const s of solids) if (X > s.x0 - q && X < s.x1 + q && Y > s.y0 - q && Y < s.y1 + q) return true; return false; };
  // 使えるランプは、1 つだけ（着く部屋の外に）
  const lamps = objs.filter(o => o.kind === 'lamp' && o.room !== first.id); w.goodLamp = lamps.length ? lamps[ri(lamps.length)].base : -1;
  w.glow34 = () => { const a = []; for (const o of objs) if (w.lit34[o.base]) for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) a.push([o.x + M + (i - 1) * P, o.y + M + (j - 1) * P]); return a; };
  // 家具の足もとの影と、ついているランプの明かりを、床の明るさに足す
  w.shade34 = () => {
    const { LR, LW, LH, fmap, lmap } = w, one = new Float32Array(P * LR * P * LR).fill(1), PL = P * LR; for (const s of solids) { const k = s.k === 'pillar' ? .3 : s.k === 'lamp' || s.k === 'chair' ? .25 : .5, e = .22; for (let y = Math.floor((s.y0 - e) * LR); y <= (s.y1 + e) * LR; y++) for (let x = Math.floor((s.x0 - e) * LR); x <= (s.x1 + e) * LR; x++) { const X = (x + .5) / LR, Y = (y + .5) / LR, d = Math.hypot(Math.max(s.x0 - X, 0, X - s.x1), Math.max(s.y0 - Y, 0, Y - s.y1)); if (d < e) { const i = ((y % PL) + PL) % PL * PL + ((x % PL) + PL) % PL; one[i] = Math.min(one[i], 1 - k * (1 - d / e)); } } }
    for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) fmap[y * LW + x] *= one[(((y - M * LR) % PL) + PL) % PL * PL + (((x - M * LR) % PL) + PL) % PL];
    for (const [gx, gy] of w.glow34()) for (let y = Math.max(0, (gy - 2.2) * LR | 0); y < Math.min(LH, (gy + 2.2) * LR); y++) for (let x = Math.max(0, (gx - 2.2) * LR | 0); x < Math.min(LW, (gx + 2.2) * LR); x++) { const d = Math.hypot((x + .5) / LR - gx, (y + .5) / LR - gy); if (d < 2.2) { const k = 1 + .42 * (1 - d / 2.2) ** 1.5; fmap[y * LW + x] *= k; lmap[y * LW + x] *= k; } }
  };
  w.shade34();
  // 通路の曲がり方を変える（見えていない通路だけ。呼ぶ側が確かめる）
  w.rebend = () => { spread(); w.nmask = null; bakeLight(w); w.shade34(); };
  const b0 = backs[0]; Object.assign(w, { berry: true, wrapP: P, ship: true, gloss: .1, sprites, solids, objs34: objs, rooms, edges, backs, leaks: [], parts: [], panes: [], wraiths: [], beams: [], faceTex: new Map() });
  for (const d of backs) for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const x = wr(d.x) + M + i * P, y = wr(d.y) + M + j * P; if (x > 0 && y > 0 && x < MW - 1 && y < MW - 1) w.faceTex.set((y * MW + x) * 4 + [0, 1, 2, 3][d.d], T.door); }
  w.spawn = { x: wr(b0.r.cx) + M - b0.n[0] * 1.05, y: wr(b0.r.cy) + M - b0.n[1] * 1.05, a: Math.atan2(b0.n[1], b0.n[0]) };
  return w;
}
