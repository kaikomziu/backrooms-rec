// ---------- Level ZH 338（奇妙なショッピングモール）の間取り ----------
// ・売場（buildZhMall）：円筒形。1 つの階は円い床で、南＝食品区・北＝日用品区・東＝歴史区・西＝封鎖された化学区・中央＝エスカレーター
//   fl は階（-2〜2）。上るほど商品が減って暖かく、下りるほど寒く、暗く、荒れていく
// ・壊れた部屋（buildZhBroken）：売場と白い駅の両方が混ざった、狭い部屋。入るたびに見た目が違う
// ・白い駅（buildZhStation）：左（x の小さい方）は真っ暗、右は階段が並ぶ。階段の下は、暗緑色のベッドの部屋（buildZhBeds）
// ・描き方は軍事病院（render/hospital.js）と共用（w.hosp）。w.gloss は床のつやの強さ
const T_ZVENT = 75, T_ZWET = 76, T_ZENTRY = 77, T_ZDOOR = 78, T_ZTEAR = 79, T_ZDOWN = 80, T_ZUP = 81, T_ZHALF = 82, T_Z11111 = 87;
const ZH = { C: 30.5, R: 28, MW: 61, SW: 170, MID: 85, END: 64 };   // 売場の中心・半径・広さ / 駅の長さ・中央・ここまで歩くと Level ZH 336

function zhWorld(o) { return Object.assign(createWorld({ name: 'level338', hosp: true, LR: 4, eye: .5, wallVarRate: [2, 2], ceilStainRate: 0, damp: 0, ...o }), { items: [], planks: [], ghosts: [], boxes: [], sway: [], floats: [], far: 30, cellTex: new Map() }); }
// 立体を置く道具一式
function zhPut(w) {
  const light = (x, y, z, nx, ny, nz) => { const s = sampleL(w, w.lmap, x, y) * 1.1 * (.8 + .2 * nz + .07 * (nx * .6 + ny * .8)); l9Out[0] = s; l9Out[1] = s; l9Out[2] = s * .98; };
  const put = (x, y, a, r, f, far) => { const o = { x, y, c: Math.cos(a), s: Math.sin(a) }, B = l10Kit(o, light), S = []; f(B, S); const it = { x, y, r, q: B.Q }; if (far) { const F = l10Kit(o, light); far(F); it.far = F.Q; } w.items.push(it);
    for (const s of S) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [i, j] of [[0, 1], [2, 1], [2, 3], [0, 3]]) { const q = B.wp(s[i], s[j]); x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); } w.boxes.push({ x0, y0, x1, y1, z0: 0, z1: .6, hidden: true, solid: true }); } return it; };
  const use = (x, y, id, more) => { const s = { x, y, w: .3, h: .3, tex: l61Smoke[0], hidden: true, r: 0, use: id, ...more }; w.sprites.push(s); return s; };
  return { put, use };
}

// ================= 売場の物 =================
const ZHF = {
  // 陳列棚。長さ L（x 方向）、両面。g：商品の絵 2 枚（表・裏）、n：段数、stock：残っている割合
  shelf(L, g, n, stock, R) {
    const T = ZHT, t = .19, Ht = n * .118 + .05, h = L / 2, col = { col: [200, 200, 200] };
    return [(B, S) => {
      B.wall(false, -.012, -h, h, .02, Ht, [0, -1, 0], T.back, { step: 2 }); B.wall(false, .012, -h, h, .02, Ht, [0, 1, 0], T.back, { step: 2 });
      for (const s of [-1, 1]) { B.wall(true, s * h, -t, t, 0, Ht, [s, 0, 0], T.metal, { step: 9 }); B.wall(false, s * t, -h, h, 0, .045, [0, s, 0], T.metal, { step: 2 }); }
      B.flat(-h, -t, h, t, Ht, 1, T.metal);
      for (const s of [-1, 1]) for (let r = 0; r < n; r++) {
        const z = .045 + r * .118, d = r === 0 ? t : t - .02;
        B.flat(-h, s > 0 ? 0 : -d, h, s > 0 ? d : 0, z, 1, T.metal); if (r) B.quad([[-h, s * d, z], [h, s * d, z], [h, s * d, z - .016], [-h, s * d, z - .016]], [0, 0, L * 1.6, 0, L * 1.6, .12, 0, .12], [0, s, 0], T.tag);
        for (let x = -h; x < h - .01; x += 1) for (const [y, c] of [[d - .015, 200], [d - .085, 110]]) {
          if (R() > stock) continue; const e = Math.min(h, x + 1), v = ((R() * 4) | 0) * .25, u = R(), G = T[g[s > 0 ? 1 : 0]], w = (e - x) * 2.2;
          B.quad([[x, s * y, z + .1], [e, s * y, z + .1], [e, s * y, z], [x, s * y, z]], [u, v + .012, u + w, v + .012, u + w, v + .249, u, v + .249], [0, s, 0], G, { col: [c, c, c] });
        }
      }
      S.push([-h, -t, h, t]);
    }, F => {                                                 // 遠くから見たとき：1 面 1 枚
      for (const s of [-1, 1]) { const G = stock > .5 ? T['f' + g[s > 0 ? 1 : 0][1]] : T.back; F.quad([[-h, s * t, Ht], [h, s * t, Ht], [h, s * t, 0], [-h, s * t, 0]], [0, 0, L * 2.2, 0, L * 2.2, .999, 0, .999], [0, s, 0], G); F.wall(true, s * h, -t, t, 0, Ht, [s, 0, 0], T.metal, { step: 9 }); }
      F.flat(-h, -t, h, t, Ht, 1, T.metal);
    }];
  },
  // 買い物カート：網のかごと、薄い黄色の持ち手（x の正の側が前）
  cart(B, S) {
    const T = ZHT, o = { two: true }, m = [0, 0, 1.4, 0, 1.4, .8, 0, .8];
    for (const s of [-1, 1]) { B.quad([[-.15, s * .1, .34], [.2, s * .085, .31], [.16, s * .07, .17], [-.12, s * .08, .17]], m, [0, s, 0], T.mesh, o); B.bar([-.15, s * .1, .34], [.2, s * .085, .31], .006, T.steel); B.bar([-.14, s * .09, .35], [-.11, s * .08, .06], .007, T.steel); B.bar([-.11, s * .08, .06], [.17, s * .07, .05], .007, T.steel); for (const x of [-.1, .16]) B.cyl(x, s * .075, .024, 'y', .024, .008, T.metal, T.metal, 8); B.bar([-.15, s * .1, .34], [-.2, s * .1, .385], .008, T.beige); }
    B.quad([[.2, -.085, .31], [.2, .085, .31], [.16, .07, .17], [.16, -.07, .17]], m, [1, 0, 0], T.mesh, o); B.quad([[-.15, -.1, .34], [-.15, .1, .34], [-.12, .08, .17], [-.12, -.08, .17]], m, [-1, 0, 0], T.mesh, o); B.quad([[-.12, -.08, .17], [.16, -.07, .17], [.16, .07, .17], [-.12, .08, .17]], m, [0, 0, 1], T.mesh, o);
    B.bar([-.2, -.115, .385], [-.2, .115, .385], .017, T.beige); if (S) S.push([-.2, -.1, .19, .1]);
  },
  // 低い陳列台。goods：商品の絵
  table(B, S, g) { const T = ZHT; B.box(-.36, -.2, .36, .2, 0, .24, T.wood); B.box(-.38, -.22, .38, .22, .24, .255, T.wood); for (const y of [-.12, 0, .12]) for (const s of [-1, 1]) B.quad([[-.34, y, .345], [.34, y, .345], [.34, y, .255], [-.34, y, .255]], [0, .262, 1.4, .262, 1.4, .498, 0, .498], [0, s, 0], T[g]); S.push([-.38, -.22, .38, .22]); },
  signOn(B, tex, x, z, w = .34, h = .2) { B.bar([x - w * .4, 0, 1], [x - w * .4, 0, z + h], .003, ZHT.metal); B.bar([x + w * .4, 0, 1], [x + w * .4, 0, z + h], .003, ZHT.metal); for (const s of [-1, 1]) B.wall(false, s * .006, x - w / 2, x + w / 2, z, z + h, [0, s, 0], tex, { fit: true, flip: s < 0, step: 9 }); },
  // 止まったエスカレーター（x の正へ向かって上る）
  esc(B, S) { const T = ZHT, L = 2.6, N = 18; for (let k = 0; k < N; k++) { const x = -L / 2 + k * L / N, z = (k + 1) * 1.06 / N; B.quad([[x, -.2, z], [x, .2, z], [x, .2, z - 1.06 / N], [x, -.2, z - 1.06 / N]], [0, 0, .8, 0, .8, .1, 0, .1], [-1, 0, 0], T.step); B.quad([[x, -.2, z], [x + L / N, -.2, z], [x + L / N, .2, z], [x, .2, z]], [0, 0, 0, .3, .8, .3, .8, 0], [0, 0, 1], T.step); }
    for (const s of [-1, 1]) { for (let k = 0; k < 4; k++) { const a = -L / 2 + k * L / 4, b = a + L / 4, za = k * .265, zb = za + .265; B.quad([[a, s * .23, za + .2], [b, s * .23, zb + .2], [b, s * .23, Math.max(0, zb - .12)], [a, s * .23, Math.max(0, za - .12)]], [0, 0, .6, 0, .6, .4, 0, .4], [0, s, 0], T.steel, { two: true }); } B.bar([-L / 2 - .1, s * .23, .2], [L / 2, s * .23, 1.26], .02, T.metal); } S.push([-L / 2 + .15, -.26, L / 2, .26]); },
  bench(B, S) { const T = ZHT; for (let k = 0; k < 3; k++) B.box(-.42, -.11 + k * .075, .42, -.05 + k * .075, .15, .168, T.wood); for (const s of [-.34, .34]) B.box(s - .02, -.1, s + .02, .1, 0, .15, T.metal); S.push([-.42, -.12, .42, .12]); },
  // 展示台。k：展示品
  relic(B, S, k) { const T = ZHT; B.box(-.17, -.17, .17, .17, 0, .3, T.wood); if (k === 0) { B.box(-.1, -.06, .1, .06, .3, .43, T.wood); B.cyl(-.04, -.062, .37, 'y', .035, .004, T.beige, T.beige, 10); B.bar([.07, 0, .43], [.12, 0, .56], .004, T.steel); } else if (k === 1) { for (const [r, z, h] of [[.035, .315, .015], [.07, .38, .05], [.055, .44, .015], [.03, .475, .025], [.042, .505, .006]]) B.cyl(0, 0, z, 'z', r, h, T.sHist, T.wood, 12); } else if (k === 2) { B.box(-.07, -.04, .07, .04, .3, .39, T.metal); B.cyl(0, -.05, .345, 'y', .032, .02, T.steel, T.metal, 10); B.box(-.03, -.03, .03, .03, .39, .41, T.steel); } else { B.box(-.08, -.05, .08, .05, .3, .52, T.wood); B.quad([[-.055, -.052, .5], [.055, -.052, .5], [.055, -.052, .39], [-.055, -.052, .39]], [0, 0, .999, 0, .999, .999, 0, .999], [0, -1, 0], T.beige); }
    for (const [x, y] of [[-.16, -.16], [.16, -.16], [-.16, .16], [.16, .16]]) B.bar([x, y, .3], [x, y, .6], .004, T.steel); for (const s of [-1, 1]) { B.bar([-.16, s * .16, .6], [.16, s * .16, .6], .004, T.steel); B.bar([s * .16, -.16, .6], [s * .16, .16, .6], .004, T.steel); } S.push([-.18, -.18, .18, .18]); },
  // ハンガーラックに掛かった防寒着
  rack(B, S) { const T = ZHT; for (const s of [-1, 1]) { B.bar([s * .38, 0, 0], [s * .38, 0, .52], .01, T.steel); B.bar([s * .38, -.12, .01], [s * .38, .12, .01], .01, T.steel); } B.bar([-.38, 0, .52], [.38, 0, .52], .01, T.steel); const C = [[150, 60, 50], [70, 90, 140], [70, 110, 80], [180, 150, 90]]; for (let k = 0; k < 9; k++) { const x = -.32 + k * .08; B.box(x - .022, -.1, x + .022, .1, .2, .47, T.whiteWall, { col: C[k % 4] }); B.box(x - .018, -.13, x + .018, .13, .25, .42, T.whiteWall, { col: C[k % 4].map(v => v * .85) }); } S.push([-.4, -.13, .4, .13]); },
  bed(B, S) { const T = ZHT; for (const [x, y] of [[-.32, -.13], [.32, -.13], [-.32, .13], [.32, .13]]) B.bar([x, y, 0], [x, y, x < 0 ? .26 : .32], .012, T.metal); B.box(-.32, -.14, .32, .14, .1, .19, T.green); B.box(.18, -.1, .3, .1, .19, .225, T.green, { col: [260, 260, 260] }); for (const s of [-1, 1]) B.bar([s * .32, -.13, s < 0 ? .26 : .32], [s * .32, .13, s < 0 ? .26 : .32], .012, T.metal); S.push([-.33, -.14, .33, .14]); },
};

// 「11111」と書かれた、古い鉄の扉
let zhD11111 = null;
const zhDoor11111 = () => zhD11111 || (zhD11111 = withMip(l53Draw(l53Flat(196, 192, 182, 6), c => { c.fillStyle = '#50565a'; c.fillRect(26, 18, 76, 110); c.fillStyle = '#6c7478'; c.fillRect(30, 22, 68, 106); c.strokeStyle = '#4a5054'; c.lineWidth = 2; c.strokeRect(36, 60, 56, 58); c.fillStyle = '#d8d2b4'; c.fillRect(38, 32, 52, 18); l20Text(c, [['11111', 64, 41.5, 17, '#2a2420', 50, 1]]); c.fillStyle = '#c8b060'; c.fillRect(88, 76, 4, 12); })));

// ================= 売場 =================
function buildZhMall(seed, fl) {
  const R = mulberry32(seed), { C, R: RD, MW } = ZH, MH = MW, n = MW * MH, at = (x, y) => y * MW + x, map = new Uint8Array(n).fill(T_WALL), rect = (x0, y0, x1, y1, v) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) map[at(x, y)] = v; };
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (Math.hypot(x + .5 - C, y + .5 - C) < RD) map[at(x, y)] = 0;
  // 化学区（西）と歴史区（東）：壁で囲った部屋。戸口は中央を向く
  rect(4, 25, 13, 35, T_WALL); rect(5, 26, 12, 34, 0); map[at(13, 30)] = 0;
  rect(47, 23, 57, 37, T_WALL); rect(48, 24, 56, 36, 0); map[at(47, 26)] = map[at(47, 34)] = 0; map[at(52, 30)] = map[at(53, 30)] = T_WALL;
  // 入口（南の端）・通気口・壁に半分埋まったカート
  map[at(30, 59)] = map[at(30, 58)] = T_WALL; map[at(30, 58)] = T_ZENTRY; if (Math.hypot(.5, 58 - C) < RD) { map[at(30, 58)] = T_ZENTRY; }
  const rim = []; for (let y = 1; y < MH - 1; y++) for (let x = 1; x < MW - 1; x++) if (map[at(x, y)] === T_WALL && !(x > 3 && x < 14 && y > 24 && y < 36) && !(x > 46 && y > 22 && y < 38)) { const o = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => !map[at(x + a, y + b)]); if (o.length === 1 && Math.abs(x - 30) > 3) rim.push([x, y, o[0][0], o[0][1]]); }
  const spot = f => { const c = rim.filter(q => !q.t && f(q)); const q = c[(R() * c.length) | 0]; q.t = 1; return q; }, vent = spot(q => q[1] > 38), wetV = spot(q => q[1] < 22), half = spot(q => q[1] < 24 || q[1] > 36);
  map[at(vent[0], vent[1])] = T_ZVENT; if (l20Has('Level 17')) map[at(wetV[0], wetV[1])] = T_ZWET; map[at(half[0], half[1])] = T_ZHALF;
  const d111 = spot(q => Math.abs(q[0] - 30) > 6); map[at(d111[0], d111[1])] = T_Z11111;       // 「11111」の扉 → Level ZH 336
  // 明かり：下の階ほど切れている
  const live = [.12, .55, .93, .96, .98][fl + 2], hist = (x, y) => x > 46 && y > 22 && y < 38, chem = (x, y) => x < 14 && y > 24 && y < 36, up = fl < 2 ? [28, 30] : null, ceilMask = new Uint8Array(n).fill(1); if (up) for (const x of [29, 30, 31]) ceilMask[at(x, 28)] = 0;
  const floor = new Uint8Array(n); if (fl > -2) for (const x of [30, 31]) floor[at(x, 32)] = F_HOLE;
  const cold = fl < 0, w = zhWorld({ MW, MH, map, floor, rand: R, seed, ceilMask, sky: [520, 505, 480], skyLow: [430, 415, 390], fogK: [.13, .075, .042, .042, .042][fl + 2], fog: [[16, 20, 24], [44, 50, 54], [120, 112, 104], [140, 124, 104], [160, 136, 104]][fl + 2], ambient: [.1, .22, .36, .4, .44][fl + 2], lightRadius: 4, lightPower: 1.1,
    tex: { walls: [ZHT.wall, ZHT.wallPic, ZHT.hist, ZHT.chem], floor: ZHT.floor, floors: [ZHT.floor, ZHT.slime], ceil: [ZHT.ceil], light: ZHT.panel, deadLight: ZHT.dead, doors: { [T_ZVENT]: ZHT.vent, [T_ZWET]: ZHT.vent2, [T_ZENTRY]: ZHT.entry, [T_ZHALF]: ZHT.half, [T_Z11111]: zhDoor11111() } },
    panelFn: (x, y) => { if (!ceilMask[at(x, y)]) return 2; if (hist(x, y)) return x % 4 === 0 && y % 4 === 2 && fl > -2 ? 2 : 0; if (chem(x, y)) return x % 4 === 1 && y % 4 === 2 ? 1 : 0; return x % 2 === 1 && y % 2 === 0 ? (R() < live ? 2 : 1) : 0; } });
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) w.wallVar[at(x, y)] = hist(x, y) && x < 58 ? 2 : chem(x, y) ? 3 : R() < .3 ? 1 : 0;
  if (fl > -2) for (const m of [w.lmap, w.fmap]) for (let j = 0; j < w.LH; j++) for (let i = 0; i < w.LW; i++) m[j * w.LW + i] *= hist((i / w.LR) | 0, (j / w.LR) | 0) ? 1.1 : fl < 0 ? 1.1 : 1.18;   // 売場は隅まで明るい
  if (fl >= 0) w.lightBoost = .15;   // 明るい売場では、ビデオライトで天井が白飛びしないように弱める
  Object.assign(w, { zone: 'mall', fl, gloss: fl < 0 ? .55 : .75, vent, wetV, half, d111, hist, chem });
  const { put, use } = zhPut(w), H = Math.PI / 2, stock = [.45, .75, .97, .6, .25][fl + 2];
  // ---- 棚：中央の通路（x = 30.5）をはさんで並べる ----
  const FG = ['g0', 'g1', 'g2', 'g3'], DG = ['g4', 'g5', 'g6', 'g7'], runs = [];
  for (const [ya, yb, G] of [[36.6, 56.6, FG], [4.4, 24.4, DG]]) for (let k = 0; k < 13; k++) for (const s of [-1, 1]) {
    const x = C + s * (1.15 + k * 2.1); if (x < 3 || x > 58) continue; const g = [G[(R() * 4) | 0], G[(R() * 4) | 0]], tall = k === 0 && s > 0;
    for (let y = ya; y < yb; y += 5.2) { const L = 4, m = y + L / 2; if ([[x, y], [x, y + L]].some(([a, b]) => Math.hypot(a - C, b - C) > RD - 1.5) || (Math.abs(x - C) > 15 && m > 21 && m < 40)) continue; if (fl === -2 && R() < .25) continue; const nr = tall ? 7 : R() < .6 ? 5 : 6, tilt = fl < 0 && R() < .25 ? (R() - .5) * .16 : 0; put(x, m, H + tilt, 2.1, ...ZHF.shelf(L, g, nr, stock, R)); runs.push([x, m, L, G === FG]); }
  }
  // ---- 品物（取れる物） ----
  const nf = [2, 4, 7, 4, 1][fl + 2], pick2 = food => { const c = runs.filter(r => r[3] === food && !r[4]); const r = c[(R() * c.length) | 0]; if (r) r[4] = 1; return r; };
  for (let k = 0; k < nf; k++) { const r = pick2(true); if (r) { const s = R() < .5 ? -1 : 1; use(r[0] + s * .15, r[1] + (R() - .5) * 2, k % 3 === 2 ? 'zhwater' : 'zhfood'); } }
  for (let k = 0; k < Math.min(4, nf); k++) { const r = pick2(false); if (r) use(r[0] + .15 * (R() < .5 ? -1 : 1), r[1] + (R() - .5) * 2, 'zhdaily', { k }); }
  if (fl > -2) for (const x of [26.6, 35.2]) { put(x, 23.2, 0, .6, ZHF.rack); use(x, 23.2, 'zhcoat'); }
  // ---- 食品区と日用品区のあいだ：試食の台（毒がある） ----
  for (const x of [17.5, 20.5, 40.5, 43.5]) for (const y of [28.4, 32.6]) { put(x, y, 0, .7, (B, S) => { ZHF.table(B, S, R() < .5 ? 'g2' : 'g3'); ZHF.signOn(B, ZHT.sTry, 0, .52, .3, .17); }); use(x, y, 'zhtry'); }
  // ---- 掛け布（風で揺れる）・案内 ----
  for (let y = 38.8; y < 57; y += 5.2) { const it = put(C, y, 0, .5, B => { for (const s of [-1, 1]) B.wall(false, s * .004, -.17, .17, .7, 1, [0, s, 0], ZHT.banner, { fit: true, flip: s < 0, step: 9 }); }); w.sway.push({ q: it.q, base: it.q.map(q => q.P.slice()), ph: y }); }
  for (const [x, y, t] of [[28.4, 35.2, 'sFood'], [32.6, 25.6, 'sDaily'], [45.4, 28, 'sHist'], [45.4, 32.6, 'sHist'], [15.6, 30.5, 'sChem']]) put(x, y, x > 40 ? -H : x < 20 ? H : 0, .4, B => ZHF.signOn(B, ZHT[t], 0, .7));
  // ---- 中央：エスカレーター ----
  if (up) { put(30.2, 28.5, 0, 1.6, ZHF.esc); use(28.9, 28.5, 'zhup'); }
  if (fl > -2) { put(31, 32.5, 0, 1.2, (B, S) => { for (const s of [-1, 1]) { B.wall(false, s * .47, -1, 1, 0, .24, [0, s, 0], ZHT.steel, { two: true }); B.bar([-1.1, s * .47, .25], [1, s * .47, .25], .02, ZHT.metal); S.push([-1, s * .47 - .02, 1, s * .47 + .02]); } B.wall(true, 1, -.47, .47, 0, .24, [1, 0, 0], ZHT.steel, { two: true }); S.push([.96, -.47, 1, .47], [-1, -.47, .96, .47]); for (let k = 0; k < 3; k++) B.flat(-1.02 + k * .1, -.44, -.92 + k * .1, .44, .004 + (2 - k) * .001, 1, ZHT.step); }); use(30.1, 32.5, 'zhdown'); }
  // ---- 買い物カート ----
  put(30.96, 56.05, -H - .12, .3, ZHF.cart); for (let k = 0; k < 9; k++) { const r = runs[(R() * runs.length) | 0]; put(r[0] + (R() < .5 ? -.42 : .42), r[1] + (R() - .5) * 3, H * (R() < .5 ? 1 : -1) + (R() - .5) * .3, .3, B => ZHF.cart(B)); }
  // 壁に半分埋まったカート
  put(half[0] + .5 + half[2] * .58, half[1] + .5 + half[3] * .58, Math.atan2(half[3], half[2]), .4, B => ZHF.cart(B));
  // ---- 歴史区：展示台・長椅子 ----
  [[50, 25.6], [54, 25.6], [50, 35.2], [54, 35.2], [55.2, 30.5]].forEach(([x, y], k) => { put(x, y, 0, .5, (B, S) => ZHF.relic(B, S, k % 4)); use(x, y, 'zhrelic', { k: k % 4 }); });
  put(50.4, 28.6, 0, .6, ZHF.bench); use(50.4, 28.6, 'zhrest'); put(50.4, 32.4, 0, .6, ZHF.bench); use(50.4, 32.4, 'zhrest'); put(56.2, 27.6, -H, .8, ...ZHF.shelf(2, ['g1', 'g1'], 5, .6, R)); use(56, 27.6, 'zhwater'); use(56, 28.2, 'zhfood');
  put(48.6, 30.5, -H, .4, B => ZHF.signOn(B, ZHT.sPhoto, 0, .68, .3, .18));
  // ---- 化学区：戸口をふさぐ柵の向こうに、荒れた部屋が見える ----
  put(13.5, 30.5, H, .7, (B, S) => { for (const z of [.2, .42, .64]) B.box(-.5, -.03, .5, .03, z, z + .1, ZHT.beige, { col: z === .42 ? [230, 70, 50] : [240, 210, 120] }); for (const s of [-.46, .46]) B.box(s - .03, -.05, s + .03, .05, 0, .8, ZHT.metal); S.push([-.5, -.12, .5, .12]); }); use(13.5, 30.5, 'zhchem');
  for (const [x, y, a] of [[10.6, 29, .4], [9, 32, 1.9], [7.4, 28, 2.6]]) put(x, y, a, .7, B => { B.box(-.4, -.02, .4, .02, .02, .42, ZHT.steel); for (const s of [-.36, .36]) for (const z of [.06, .38]) B.bar([s, 0, z], [s, .34, z], .012, ZHT.metal); });
  for (const [x, y] of [[10, 30.6], [8, 30], [11, 32.6], [6.6, 32]]) { put(x, y, 0, .8, B => B.flat(-.5, -.36, .5, .4, .006, 1, ZHT.slime, { emit: [.5, .6, .4] })); put(x + .4, y - .5, R() * 6, .3, B => { B.cyl(0, 0, .05, 'y', .05, .07, ZHT.slime, ZHT.steel, 8); B.cyl(.2, .1, .04, 'z', .04, .04, ZHT.steel, ZHT.slime, 8); }); }
  put(9.4, 30.4, .7, .8, B => { B.box(-.4, -.05, .4, .05, .5, .53, ZHT.steel); B.bar([-.38, 0, .53], [-.3, 0, 1], .004, ZHT.metal); B.bar([.3, 0, .5], [.36, 0, .06], .01, ZHT.beige); });
  // ---- 暗い階にいるもの：1 つの階に、笑顔は 1 つだけ。手の長い影は、近づくと消える ----
  if (cold) { const r = runs.filter(q => Math.hypot(q[0] - C, q[1] - C) > 14 && q[1] < 26), q = r[(R() * r.length) | 0]; w.smile = { x: q[0] + 1.05, y: q[1], w: .34, h: .5, tex: zhSmileTex, noShadow: true, lit: 1.1, r: 0 }; w.sprites.push(w.smile); const e = runs.filter(q => q[1] > 40 && Math.abs(q[0] - C) > 6), u = e[(R() * e.length) | 0]; if (u) { w.long = { x: u[0] + 1.05, y: u[1], w: .72, h: .86, tex: zhLongTex, shadow: true, r: 0 }; w.sprites.push(w.long); } }
  w.spawn = { x: 30.5, y: 56.6, a: -H }; w.spawnUp = { x: 28.3, y: 29.3, a: -2.2 }; w.spawnDn = { x: 29.3, y: 33.2, a: 2.2 };
  return w;
}

// ================= 壊れた部屋 =================
function buildZhBroken(seed) {
  const R = mulberry32(seed), MW = 11, MH = 9, n = MW * MH, at = (x, y) => y * MW + x, map = new Uint8Array(n).fill(T_WALL), kind = (R() * 3) | 0;
  for (let y = 1; y < MH - 1; y++) for (let x = 1; x < MW - 1; x++) map[at(x, y)] = 0;
  for (let k = 0; k < 4; k++) { const x = 2 + ((R() * 7) | 0), y = 2 + ((R() * 5) | 0); if (Math.hypot(x - 5, y - 4) > 1.6) map[at(x, y)] = T_WALL; }
  const dy = 2 + ((R() * 5) | 0), ty = 2 + ((R() * 5) | 0); map[at(MW - 1, dy)] = T_ZDOOR; map[at(0, ty)] = T_ZTEAR; for (let x = 1; x < MW - 1; x++) { if (x >= 5) map[at(x, dy)] = 0; if (x <= 5) map[at(x, ty)] = 0; } for (let y = Math.min(dy, ty, 4); y <= Math.max(dy, ty, 4); y++) map[at(5, y)] = 0;
  const w = zhWorld({ MW, MH, map, rand: R, seed, fogK: .06, fog: [[60, 62, 64], [70, 58, 50], [56, 46, 64]][kind], ambient: .36, lightRadius: 4, lightPower: 1.3, tex: { walls: [ZHT.bk0, ZHT.bk1, ZHT.bk2, ZHT.wall, ZHT.whiteWall], floor: ZHT.floor, floors: [ZHT.floor, ZHT.whiteFloor, ZHT.wall], ceil: [ZHT.ceil, ZHT.floor, ZHT.whiteWall], light: ZHT.panel, deadLight: ZHT.dead, doors: { [T_ZDOOR]: ZHT.door, [T_ZTEAR]: ZHT.tear } }, floorVarFn: () => { const r = R(); return r < .5 ? 0 : r < .9 ? 1 : 2; }, panelFn: () => R() < .13 ? 2 : 0 });
  for (let i = 0; i < n; i++) { const r = R(); w.wallVar[i] = r < .55 ? kind : (R() * 5) | 0; w.ceilVar[i] = R() < .5 ? 0 : 1 + ((R() * 2) | 0); }
  Object.assign(w, { zone: 'broken', gloss: 0 }); const { put } = zhPut(w), G = ['g0', 'g1', 'g2', 'g4', 'g5', 'g6'], H = Math.PI / 2;
  // 壁に埋まった棚・ベッド・カート
  const edge = []; for (let y = 1; y < MH - 1; y++) for (let x = 1; x < MW - 1; x++) if (!map[at(x, y)]) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (map[at(x + a, y + b)] === T_WALL) edge.push([x + .5 + a * .5, y + .5 + b * .5, Math.atan2(b, a)]);
  for (let k = 0; k < 16; k++) { const e = edge[(R() * edge.length) | 0], a = e[2] + (R() - .5) * .9; put(e[0], e[1], a, 1, k % 3 === 0 ? ZHF.shelf(1.2, [G[k % 6], G[(k + 2) % 6]], 4, .8, R)[0] : k % 3 === 1 ? B => ZHF.bed(B, []) : B => ZHF.cart(B)); if (k % 3 === 0) w.boxes.pop(); }
  // 宙に浮いて、ゆっくり上下する物。天井から逆さに生えたベッド
  for (let k = 0; k < 20; k++) { const x = 1.5 + R() * 8, y = 1.5 + R() * 6, z = .25 + R() * .4; if (map[at(x | 0, y | 0)]) continue; const it = put(x, y, R() * 6, .6, B => { if (k % 3 === 0) ZHF.cart(B); else if (k % 3 === 1) B.box(-.12, -.09, .12, .09, 0, .16, ZHT.f3, { fit: true }); else B.cyl(0, 0, .06, 'y', .07, .05, ZHT.beige, ZHT.sTry, 10); }); const flip = R() < .4 ? -1 : 1; w.floats.push({ q: it.q, base: it.q.map(q => q.P.map((v, i) => i % 3 === 2 ? z + (v - .1) * flip : v)), ph: R() * 6 }); for (const q of it.q) q.two = true; }
  w.spawn = { x: 5.5, y: 4.5, a: R() * 6.28 };
  return w;
}

// ================= 白い駅 =================
function buildZhStation(seed) {
  const R = mulberry32(seed), { SW: MW, MID } = ZH, MH = 13, at = (x, y) => y * MW + x, map = new Uint8Array(MW * MH).fill(T_WALL), stairs = [];
  for (let y = 2; y < MH - 1; y++) for (let x = 1; x < MW - 1; x++) map[at(x, y)] = 0;
  for (let x = MID + 5; x < MW - 4; x += 5) { map[at(x, 1)] = T_ZDOWN; stairs.push(x); }
  const w = zhWorld({ MW, MH, map, rand: R, seed, fogK: .07, fog: [24, 27, 28], ambient: .3, lightRadius: 5, lightPower: 1.3, tex: { walls: [ZHT.whiteWall], floor: ZHT.whiteFloor, floors: [ZHT.whiteFloor, ZHT.yellow, ZHT.track], ceil: [ZHT.whiteWall], light: ZHT.panel, deadLight: ZHT.dead, doors: { [T_ZDOWN]: ZHT.stairDn } }, floorVarFn: (x, y) => y < 7 ? 0 : y === 7 ? 1 : 2, panelFn: (x, y) => y === 4 && x % 4 === 1 && x > MID - 8 ? (x < MID + 8 || R() < .5 ? 2 : 1) : 0 });
  // 左へ行くほど真っ暗になる
  for (const m of [w.lmap, w.fmap]) for (let j = 0; j < w.LH; j++) for (let i = 0; i < w.LW; i++) { const x = i / w.LR, k = x > MID - 4 ? 1.15 : Math.max(.03, 1 - (MID - 4 - x) / 14) * 1.15; m[j * w.LW + i] *= k; }
  Object.assign(w, { zone: 'station', gloss: .35, stairs }); const { put } = zhPut(w);
  w.blockFn = (x, y, r) => y > 7.72 - r * .6;
  // 線路の手前の低い縁・柱・案内
  for (let x = 1; x < MW - 1; x += 4) put(x + 2, 7.8, 0, 2, B => { for (const s of [-1, 1]) B.wall(false, s * .02, -2, 2, 0, .14, [0, s, 0], ZHT.whiteWall, { step: 2, col: [170, 176, 176] }); B.flat(-2, -.02, 2, .02, .14, 1, ZHT.steel); });
  for (let x = 6; x < MW - 4; x += 8) { put(x + .5, 6.2, 0, .5, (B, S) => { B.box(-.14, -.14, .14, .14, 0, 1.2, ZHT.whiteWall); S.push([-.14, -.14, .14, .14]); }); if (x % 16 === 6 && x > MID - 20) put(x + 4, 5, Math.PI / 2, .4, B => ZHF.signOn(B, ZHT.sPlat, 0, .7)); if (x % 24 === 14) put(x + 4, 2.4, 0, .6, ZHF.bench); }
  w.smile = { x: MID - 34, y: 4.3, w: .34, h: .5, tex: zhSmileTex, noShadow: true, lit: 1.1, r: 0 }; w.sprites.push(w.smile);
  w.spawn = { x: MID + .5, y: 4.5, a: 0 }; w.spawnUp = i => ({ x: stairs[i] + .5, y: 2.7, a: Math.PI / 2 });
  return w;
}
// 階段の下：暗緑色のベッドが敷き詰められた部屋
function buildZhBeds(seed) {
  const R = mulberry32(seed), MW = 19, MH = 15, at = (x, y) => y * MW + x, map = new Uint8Array(MW * MH).fill(T_WALL); for (let y = 1; y < MH - 1; y++) for (let x = 1; x < MW - 1; x++) map[at(x, y)] = 0; map[at(9, 0)] = T_ZUP;
  const w = zhWorld({ MW, MH, map, rand: R, seed, fogK: .08, fog: [16, 22, 19], ambient: .3, lightRadius: 5, lightPower: 1.1, tex: { walls: [ZHT.whiteWall], floor: ZHT.whiteFloor, floors: [ZHT.whiteFloor], ceil: [ZHT.whiteWall], light: ZHT.panel, deadLight: ZHT.dead, doors: { [T_ZUP]: ZHT.stairUp } }, panelFn: (x, y) => x % 3 === 0 && y % 4 === 2 ? (R() < .6 ? 2 : 1) : 0 });
  Object.assign(w, { zone: 'beds', gloss: .2 }); const { put, use } = zhPut(w); let k = 0;
  for (let y = 3; y < MH - 1.2; y += .92) for (const [x0, m] of [[1.45, 8], [10.55, 9]]) for (let i = 0; i < m; i++) { const x = x0 + i * .82; if (x > MW - 1.4) continue; put(x + .02, y, 0, .5, ZHF.bed); if (k++ % 23 === 7) use(x, y, 'zhbed'); }
  w.spawn = { x: 9.5, y: 1.5, a: Math.PI / 2 };
  return w;
}
