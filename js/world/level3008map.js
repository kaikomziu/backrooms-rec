// ---------- Level 3008η（ホームセンター）の地形 ----------
// 80 マス四方の区画（L3N.P）が、端なくくり返す。y 0〜29.4 が倉庫、29.4〜80 が売場。1 マスは 2.5 メートルくらい
// 箱も置物も 1 組だけ作り、いつも「カメラにいちばん近い写し」の位置へ動かして使う（l3Near）。描くのも、近くの箱だけ
// 倉庫：棚の列が x 方向に 3.2 マスおき。3 本の通り抜け（L3N.PASS）が、すべての棚の下をくぐって、どこまでも続く
// 売場：10 マス角の区画が 8 × 5。区画の中（8 マス角）は、部屋の見本・家電・小物の棚・食べ物の売場・人の基地・出口のある壁のどれか
const L3N = { P: 80, M: 40, MW: 160, LR: 3, PITCH: 3.2, ROWS: 25, DEP: 1.1, WY: 29.4, WY0: .3, H: 3.6, PASS: [5.5, 14.8, 24.1], SEC: [[.7, 4.85, 3], [6.15, 14.15, 5], [15.45, 23.45, 5], [24.75, 28.9, 3]] };
// 出口。to：行き先（作ってある階層へは自動でつながる）／ x：進んだときの文 ／ door：夜に、体を押しつけると抜けることがある
const L3N_EXITS = {
  front: { to: ['The Frontrooms'], lb: '「出口」の自動ドアを出る', x: '自動ドアが開いた。外は、まぶしい駐車場だ。……車の音と、人の話し声がする。', door: true },
  marble: { to: ['Level -753 η'], x: '通路の先も、ずっと大理石だった。足音だけが、先へ先へと響いていく。' },
  back: { to: ['Level 8 η'], lb: '裏口を開ける', x: '裏口の先は、店の外ではなかった。白い、地下の通路が続いている。', door: true },
  wood: { to: ['Level 178 η'], lb: '木の扉を開ける', x: '古い木の匂いがする。扉の向こうで、床板が小さく鳴った。', door: true },
  food: { to: ['Level 6.1 η'], x: '食べ終えて顔を上げると、まわりの机も、椅子も、さっきと違っていた。知らない店の、知らない席だ。' },
  yellow: { to: ['Level 0'], x: '黄色い壁紙。湿った絨毯の匂い。明かりの唸りが、だんだん大きくなる。' },
  ware: { to: ['Level 1', 'Level 1 η', 'Level 20'], x: '棚が、少しずつ減っていく。荷物も、値札も無くなり、コンクリートの柱だけが残った。' },
  conc: { to: ['Level 100 η'], x: '棚の間に開いた通路は、まっすぐ、灰色のまま続いている。' },
  portal: { to: ['Level 420 η'], lb: '光る枠をくぐる', x: '枠の向こうへ手を入れると、手だけが、別の場所の空気に触れた。' },
  white: { to: ['Level 569 η'], lb: '白いドアを開ける', x: '白いドアの先も、白い。……唇をなめると、塩の味がした。', door: true },
  box: { to: ['Level 📦 η'], x: '光は、もう届かない。手で触れるものは、上も、下も、段ボールだけだ。' },
  train: { to: ['Level 20 η'], lb: '「電車はこちら」の扉を開ける', x: '扉の向こうは、上へ続く階段だった。……風と、踏切の音が下りてくる。', door: true },
  noclip: { to: ['Level 723 η'], x: 'ドアは開かなかった。……それなのに、体は、もう向こう側にある。' },
};
const L3N_FOOD = { pizza: 'ピザ', fries: 'フライドポテト', meat: '肉団子', fish: '魚の煮込み', soup: '豆のスープ' };

function buildLevel3008n(seed) {
  const T = l3Tex(), R = mulberry32(seed + 3008), { P, M, MW, LR, PITCH, ROWS, DEP, WY, WY0, H, PASS, SEC } = L3N, K = l20Kit(), { BOX, use, boxes, sprites } = K, pk = a => a[(R() * a.length) | 0], ri = (a, b) => a + ((R() * (b - a + 1)) | 0);
  const lamps = [], fl = new Uint8Array(P * P), paint = (x0, y0, x1, y1, k) => { for (let y = Math.round(y0); y < y1; y++) for (let x = Math.round(x0); x < x1; x++) fl[y * P + x] = k; }, zones = [], bases = [], tvs = [];
  const exitU = (x, y, id, back, o) => use(x, y, 'l3x', { ex: id, back, ...o });
  // ================= 倉庫 =================
  paint(0, 0, P, 30, 5); for (const y of PASS) paint(0, Math.floor(y), P, Math.floor(y) + 1, 6);
  const S = { tex: T.steel, far: 34 }, BM = { tex: T.beam, far: 36 }, has = id => l20Has(L3N_EXITS[id].to), tun = { box: has('box') ? ri(3, 9) : -1, conc: has('conc') ? ri(14, 22) : -1 };   // 行き先の階層がまだ無い出口は作らない
  for (let i = 0; i < ROWS; i++) {
    const x0 = i * PITCH, x1 = x0 + DEP;
    for (const [z, h] of [[1.35, .09], [2.05, .08], [2.75, .08]]) for (const x of [x0, x1]) for (let k = 0; k < 3; k++) BOX(x - .025, .7 + k * 9.4, x + .025, .7 + (k + 1) * 9.4, z - h, z, BM);
    // 通り抜けの上にも、荷が載っている
    for (const p of PASS) {
      for (const z of [1.35, 2.05, 2.75]) if (R() < .8) BOX(x0 + .06, p - .56, x1 - .06, p + .56, z, z + .42 + R() * .14, { tex: pk(T.load), fit: true, far: 40 });
      BOX(x0 + .02, p - .64, x1 - .02, p + .64, 1.33, 1.36, { tex: T.guard, far: 30 });
      for (const s of [-1, 1]) if (!(s > 0 && [[tun.box, 1], [tun.conc, 2]].some(([t, k]) => i === t && Math.abs(SEC[k][0] - p - .68) < .3)))   /* 細い通路の入口は、ふさがない */ BOX(x0 - .1, p + s * .68 - .03, x1 + .1, p + s * .68 + .03, 0, .2, { tex: T.guard, solid: true, far: 34 });
    }
    SEC.forEach(([a, b, n], si) => {
      const st = (b - a) / n, tn = si === 1 && i === tun.box ? 'box' : si === 2 && i === tun.conc ? 'conc' : '';
      for (let j = 0; j <= n; j++) for (const x of [x0, x1]) BOX(x - .045, a + j * st - .045, x + .045, a + j * st + .045, 0, H, { ...S, far: j && j < n ? 24 : 40 });
      for (const x of [x0 - .03, x1 + .03]) for (let j = 0; j < n; j++) if (!tn) BOX(x - .008, a + j * st + .06, x + .008, a + (j + 1) * st - .06, .62, .72, { tex: T.strip, fit: true, far: 13 });
      for (let j = 0; j < n; j++) {
        const ya = a + j * st + .07, yb = a + (j + 1) * st - .07;
        for (const z of [1.35, 2.05, 2.75]) if (R() < .88) { const h = .4 + R() * .17, m = R() < .3 ? 0 : (yb - ya) * R() * .1; BOX(x0 + .05, ya + m, x1 - .05, yb - m, z, z + h, { tex: pk(T.load), fit: true, far: j && j < n - 1 ? 17 : 26 }); }
        if (tn) continue; const q = R();
        if (q < .42) { const mid = (ya + yb) / 2 + (R() - .5) * .3; BOX(x0 + .04, ya, x1 - .04, mid - .02, 0, .34 + R() * .22, { tex: pk(T.load), fit: true, solid: true, far: 15 }); BOX(x0 + .04, mid + .02, x1 - .04, yb, 0, .34 + R() * .22, { tex: pk(T.load), fit: true, solid: true, far: 15 }); }
        else if (q < .6) BOX(x0 + .02, ya + .1, x1 - .02, yb - .1, 0, .58, { tex: T.big, fit: true, solid: true, far: 18 });
        else BOX(x0 + .04, ya, x1 - .04, yb, 0, .5 + R() * .08, { tex: T.load[R() < .5 ? 6 : 7], fit: true, solid: true, far: 18 });
        BOX(x0 + .03, ya - .05, x1 - .03, yb + .05, .62, .65, { tex: T.beam, far: 14 });
        if (R() < .85) { const w = (yb - ya) / 2; for (let k = 0; k < 2; k++) if (R() < .85) BOX(x0 + .08, ya + k * w + .03, x1 - .08, ya + (k + 1) * w - .03, .65, .65 + .3 + R() * .25, { tex: pk(T.load), fit: true, far: 13 }); }
      }
      if (tn) {   // 棚の下の、細い通路
        const c = tn === 'box', w = c ? .16 : .1, h = c ? .84 : 1.12, mt = { tex: c ? T.lid : T.conc, solid: true, far: 26 }, xm = (x0 + x1) / 2;
        for (let y = a + .02; y < b - .05; y += 1) { const e = Math.min(b, y + 1); BOX(x0 + .03, y, x0 + .03 + w, e, 0, h, mt); BOX(x1 - .03 - w, y, x1 - .03, e, 0, h, mt); BOX(x0 + .03, y, x1 - .03, e, h, h + .1, { ...mt, solid: false }); if (c) BOX(x0 + .15, y, x1 - .15, e, 0, .006, { tex: T.lid, far: 20 }); }
        BOX(x0 + .1, b - .12, x1 - .1, b, 0, h, { col: c ? [0, 0, 0] : [150, 152, 148], emit: c ? 0 : .5, L: 0, solid: true }); const s = exitU(xm, a + 6.9, tn, { x: xm, y: a - .7, a: Math.PI * 1.5 }); s.use = ''; s.path = tn; s.y0 = a;
        if (!c) { BOX(x0 + .1, a - .02, x1 - .1, a, 1.12, 1.32, { tex: T.sign([['100', 64, 64, 84, '#e8e6de', 100]], { bg: [70, 72, 72] }), fit: true, far: 24 }); }
      }
    });
    if (i % 5 === 1) for (const p of PASS) { BOX(x0 + 1.5, p - .4, x0 + 1.54, p + .4, 2.2, 2.6, { tex: T.sign([[String((i / 5 | 0) * 10 + PASS.indexOf(p) + 11), 64, 66, 80, '#fff', 110]], { bg: [30, 60, 80] }), fit: true, far: 30 }); for (const s of [-.35, .35]) BOX(x0 + 1.51, p + s - .01, x0 + 1.53, p + s + .01, 2.6, H, { col: [50, 52, 54], far: 20 }); }
  }
  // 三角の目印・手押しの台車・落とし物
  for (let k = 0; k < 9; k++) { const i = ri(0, ROWS - 1), p = pk(PASS), x = i * PITCH + 1.5, y = p + (R() < .5 ? -.95 : .95); if (k < 5) { for (let j = 0; j < 5; j++) { const r = .09 - j * .016; BOX(x - r, y - r, x + r, y + r, .02 + j * .055, .075 + j * .055, { col: j === 2 ? [232, 230, 222] : [206, 78, 42], far: 16 }); } BOX(x - .13, y - .13, x + .13, y + .13, 0, .02, { col: [150, 52, 30], far: 16 }); } else { const yy = p + 2.2; BOX(x, yy - .6, x + .5, yy + .6, .06, .1, { tex: T.metal, solid: true, far: 18 }); BOX(x, yy + .56, x + .5, yy + .6, .1, .5, { col: [60, 76, 96], far: 18 }); if (R() < .7) BOX(x + .04, yy - .5, x + .46, yy + .3, .1, .4, { tex: T.lid, solid: true, far: 18 }); } }
  // ---- 倉庫と売場を分ける壁。棚のあいだの通り道に合わせて、口が開いている ----
  const gap = i => i * PITCH + (DEP + PITCH) / 2, gates = [[WY, [2, 8, 14, 20], 1], [WY0, [5, 11, 17, 23], -1]];
  const backI = pk([1, 3, 7, 9, 13, 15, 19]);
  for (const [y, gs, s] of gates) {
    const cut = gs.map(i => [gap(i) - .8, gap(i) + .8]); let x = 0; for (const [a, b] of [...cut, [P, P]]) { for (; x < a - .01;) { const e = Math.min(a, x + 5); BOX(x, y - .1, e, y + .1, 0, H, { tex: T.wall, solid: true, far: 34 }); x = e; } if (b < P) BOX(a, y - .1, b, y + .1, 1.5, H, { tex: T.wall, far: 34 }); x = b; }
    for (const i of gs) { const g = gap(i); for (const e of [-.84, .84]) BOX(g + e - .04, y - .14, g + e + .04, y + .14, 0, 1.54, { col: [206, 170, 40], solid: true, far: 26 }); BOX(g - .7, y + s * .12 - .02, g + .7, y + s * .12 + .02, 1.62, 1.98, { tex: T.sign([['倉 庫', 64, 52, 46, '#fff', 118, .5], ['ご自由にお取りください', 64, 96, 20, '#d8e4e8', 120]], {}), fit: true, far: 32 }); BOX(g - .7, y - s * .12 - .02, g + .7, y - s * .12 + .02, 1.62, 1.98, { tex: T.sign([['売 場', 64, 64, 50, '#fff', 118, .5]], {}), fit: true, far: 32 }); }
  }
  { const x = gap(backI); BOX(x - .42, WY0 + .1, x + .42, WY0 + .14, 0, .96, { tex: T.dBack, fit: true, far: 26 }); BOX(x - .34, WY0 + .1, x + .34, WY0 + .13, 1.04, 1.24, { tex: T.sign([['裏口', 64, 66, 62, '#fff', 110, .45]], { bg: [20, 120, 70], em: 170 }), fit: true, far: 34 }); exitU(x, WY0 + .25, 'back', { x, y: WY0 + 1, a: Math.PI / 2 }); lamps.push([x, WY0 + .5, .3, 3]); }

  // ================= 売場 =================
  const kinds = ['food', 'rest', 'core', 'core2', 'portal', 'goods', 'goods', 'goods', 'goods', 'goods', 'elec', 'elec', 'elec']; while (kinds.length < 38) kinds.push('room');
  for (let i = kinds.length - 1; i > 0; i--) { const j = (R() * (i + 1)) | 0; [kinds[i], kinds[j]] = [kinds[j], kinds[i]]; }
  const ba = [ri(0, 2), ri(0, 1)], bb = [ri(4, 6), ri(3, 4)];
  const door = (x, y, dx, dy, w, h, tex) => { const a = Math.abs(dy) * w + Math.abs(dx) * .03, b = Math.abs(dx) * w + Math.abs(dy) * .03; BOX(x - a, y - b, x + a, y + b, 0, h, { tex, fit: true, far: 30 }); };
  const price = (x, y, z) => { if (R() < .5) BOX(x - .035, y - .035, x + .035, y + .035, z, z + .09, { tex: T.price, fit: true, far: 7 }); };
  let ki = 0;
  for (let r = 0; r < 5; r++) for (let c = 0; c < 8; c++) {
    const X = c * 10 + 1, Y = 30 + r * 10 + 1, kind = (c === ba[0] && r === ba[1]) || (c === bb[0] && r === bb[1]) ? 'base' : kinds[ki++], cx = X + 4, cy = Y + 4; zones.push({ kind, x: cx, y: cy });
    if ((r + c) % 2) { fl[(Y - 1) * P + X + 2] = 10; }
    if (kind === 'room') l3Rooms(cx, cy);
    else if (kind === 'goods') { for (let k = 0; k < 4; k++) { const y = Y + 1 + k * 2, x0 = X + .8 + (k & 1) * .4; for (let j = 0; j < 3; j++) BOX(x0 + j * 2, y - .22, x0 + j * 2 + 1.98, y + .22, 0, .92, { tex: T.goods[(k + r + c) % 3], fit: true, rep: 2, solid: true, far: 26 }); BOX(x0 - .03, y - .24, x0, y + .24, 0, .98, { tex: T.metal, far: 20 }); use(x0 + 1 + ri(0, 4), y + .3, 'l3goods', { k: ri(0, 9) }); use(x0 + 1 + ri(0, 4), y - .3, 'l3goods', { k: ri(0, 9) }); } BOX(cx - .6, cy - .03, cx + .6, cy + .03, 1.7, 2.05, { tex: T.sign([['くらしの小物', 64, 64, 38, '#fff', 120, .5]], { bg: [120, 70, 50] }), fit: true, far: 26 }); }
    else if (kind === 'elec') l3Elec(X, Y, cx, cy);
    else if (kind === 'food' || kind === 'rest') l3Food(X, Y, cx, cy, kind === 'rest');
    else if (kind === 'base') l3Base(X, Y, cx, cy, bases.length);
    else if (kind === 'portal') {
      paint(X, Y, X + 8, Y + 8, 3); for (const s of [-1, 1]) BOX(cx + s * 3.9 - .05, cy - 3, cx + s * 3.9 + .05, cy + 3, 0, 1.1, { tex: T.paint[2], solid: true, far: 26 }); BOX(cx - 3.9, cy + 3.8, cx + 3.9, cy + 3.9, 0, 1.1, { tex: T.paint[2], solid: true, far: 26 });
      for (let k = 0; k < 5; k++) { const x = cx - 3 + k * 1.5; if (k === 2) { BOX(x - .42, cy - .03, x + .42, cy + .03, .04, 1.04, { tex: T.portal, fit: true, far: 30 }); lamps.push([x, cy, .7, 5]); exitU(x, cy, 'portal', { x, y: cy - 1.2, a: Math.PI * 1.5 }); } else { BOX(x - .36, cy + .5, x + .36, cy + .54, .04, 1, { tex: T.dStaff === 0 ? T.white : T.tvOff, fit: true, solid: true }); BOX(x - .4, cy + .54, x + .4, cy + .58, 0, 1.04, { tex: T.wood[k & 1], solid: true }); } }
      for (const s of [-1, 1]) BOX(cx + s * .46 - .04, cy - .05, cx + s * .46 + .04, cy + .05, 0, 1.08, { tex: T.wood[3], solid: true }); BOX(cx - .5, cy - .05, cx + .5, cy + .05, 1.04, 1.12, { tex: T.wood[3] }); BOX(cx - .6, Y + .6, cx + .6, Y + .64, 1.7, 2.05, { tex: T.sign([['かがみ', 64, 64, 50, '#fff', 110, .5]], { bg: [60, 66, 90] }), fit: true, far: 26 });
    } else l3Core(X, Y, cx, cy, kind === 'core2');
  }
  // ---- 部屋の見本：区画の真ん中で十字に仕切り、4 つの部屋を外へ向ける ----
  function l3Rooms(cx, cy) {
    const list = ['living', 'bed', 'kitchen', 'study', 'kids', 'dining']; for (let i = 5; i > 0; i--) { const j = (R() * (i + 1)) | 0; [list[i], list[j]] = [list[j], list[i]]; }
    [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([sx, sy], n) => {
      const kind = list[n], pt = { tex: pk(T.paint), far: 28 }, wd = T.wood[(R() * 4) | 0], cl = T.cloth[(R() * 6) | 0], cl2 = T.cloth[(R() * 6) | 0], dk = { col: [40, 40, 42] };
      // u：仕切りから x 方向へ、v：y 方向へ（どちらも 0〜4）
      const Q = (u0, u1, v0, v1, z0, z1, o) => { const xa = cx + sx * u0, xb = cx + sx * u1, ya = cy + sy * v0, yb = cy + sy * v1; return BOX(Math.min(xa, xb), Math.min(ya, yb), Math.max(xa, xb), Math.max(ya, yb), z0, z1, { far: 17, ...o }); }, W = (u, v) => [cx + sx * u, cy + sy * v];
      Q(0, .05, 0, 3.8, 0, 1.12, { ...pt, solid: true }); Q(0, 3.8, 0, .05, 0, 1.12, { ...pt, solid: true }); Q(3.8, 3.86, 0, .07, 0, 1.14, { tex: T.white, far: 24 });
      paint(Math.min(cx, cx + sx * 4), Math.min(cy, cy + sy * 4), Math.max(cx, cx + sx * 4), Math.max(cy, cy + sy * 4), kind === 'kitchen' ? pk([4, 9]) : kind === 'bed' ? pk([1, 3]) : pk([1, 2, 3]));
      const pic = (v, u) => u ? Q(u, u + .5, .05, .07, .62, .98, { tex: pk(T.pic), fit: true, far: 14 }) : Q(.05, .07, v, v + .5, .62, .98, { tex: pk(T.pic), fit: true, far: 14 });
      const lamp = (u, v) => { Q(u - .1, u + .1, v - .1, v + .1, 0, .02, dk); Q(u - .012, u + .012, v - .012, v + .012, .02, .62, dk); Q(u - .11, u + .11, v - .11, v + .11, .6, .76, { col: [250, 226, 176], emit: .95 }); if (R() < .3) lamps.push([...W(u, v), .5, 3.4]); };
      const chair = (u, v, bu, bv) => { Q(u - .13, u + .13, v - .13, v + .13, .15, .18, { tex: wd }); for (const a of [-.11, .11]) for (const b of [-.11, .11]) Q(u + a - .013, u + a + .013, v + b - .013, v + b + .013, 0, .15, { tex: wd, far: 9 }); Q(u + (bu ? bu * .13 : -.13) - (bu ? .015 : 0), u + (bu ? bu * .13 : .13) + (bu ? .015 : 0), v + (bv ? bv * .13 : -.13) - (bv ? .015 : 0), v + (bv ? bv * .13 : .13) + (bv ? .015 : 0), .18, .42, { tex: wd }); };
      const table = (u, v, a, b, z = .28) => { Q(u - a, u + a, v - b, v + b, z - .03, z, { tex: wd, solid: true }); for (const i of [-1, 1]) for (const j of [-1, 1]) Q(u + i * (a - .04) - .02, u + i * (a - .04) + .02, v + j * (b - .04) - .02, v + j * (b - .04) + .02, 0, z - .03, { tex: wd, far: 11 }); };
      const sit = (u, v, w) => use(...W(u, v), 'l3sit', { w });
      if (kind === 'living') {
        const L = 1.7 + R() * .5; Q(.12, .62, .7, .7 + L, .05, .19, { tex: cl, solid: true }); Q(.08, .22, .7, .7 + L, .05, .4, { tex: cl }); for (const v of [.6, .7 + L]) Q(.08, .62, v, v + .1, .05, .28, { tex: cl }); for (let k = 0; k < 2; k++) Q(.22, .34, .85 + k * (L - .5), 1.05 + k * (L - .5), .19, .35, { tex: cl2, far: 10 }); sit(.5, .7 + L / 2, 'ソファー');
        Q(.75, 2.4, .7, 2.6, 0, .006, { tex: pk(T.rug), ts: 72 }); table(1.35, .7 + L / 2, .28, .5, .17); Q(1.28, 1.4, 1.4, 1.5, .17, .24, { col: [90, 130, 90], far: 9 }); lamp(.35, 3.1);
        Q(1.4, 3.2, .1, .42, 0, .2, { tex: T.drawer, fit: true, rep: 2, solid: true }); tvs.push(Q(1.85, 2.75, .2, .24, .24, .74, { tex: T.tvOff, fit: true })); Q(2.2, 2.4, .18, .28, .2, .24, dk); pic(1.3); price(...W(1.35, 2.1), .17);
      } else if (kind === 'bed') {
        const v0 = 1.1; Q(.08, 1.85, v0, v0 + 1.25, .04, .15, { tex: wd, solid: true }); Q(.06, .11, v0 - .03, v0 + 1.28, .04, .5, { tex: wd }); Q(.12, 1.82, v0 + .03, v0 + 1.22, .15, .25, { tex: T.white }); Q(.7, 1.85, v0 + .01, v0 + 1.24, .2, .27, { tex: cl }); for (const v of [.12, .68]) Q(.16, .46, v0 + v, v0 + v + .46, .25, .31, { tex: cl2 }); use(...W(1, v0 + .6), 'l3bed', {});
        for (const v of [v0 - .42, v0 + 1.33]) { Q(.1, .42, v, v + .34, 0, .22, { tex: T.drawer, fit: true, solid: true }); } Q(.2, .32, v0 - .3, v0 - .2, .22, .3, dk); Q(.17, .35, v0 - .33, v0 - .17, .3, .4, { col: [250, 226, 176], emit: .95 }); if (R() < .3) lamps.push([...W(.4, v0 - .2), .4, 3]);
        Q(1.3, 3.1, .08, .5, 0, .96, { tex: pk([T.closet, T.closetB]), fit: true, rep: 2, solid: true }); Q(1.1, 2.6, v0 - .1, v0 + 2, 0, .005, { tex: pk(T.rug), ts: 72 }); pic(v0 + .4);
      } else if (kind === 'kitchen') {
        Q(.08, .5, .5, 1.5, 0, .36, { tex: T.kitchen, fit: true, solid: true }); Q(.08, .5, 1.5, 2.1, 0, .36, { tex: T.oven, fit: true, solid: true }); Q(.08, .5, 2.1, 3.3, 0, .36, { tex: T.kitchen, fit: true, solid: true }); Q(.06, .53, .48, 3.32, .36, .38, { tex: pk([T.metal, wd]) }); Q(.14, .42, 2.4, 2.85, .381, .384, dk); Q(.14, .17, 2.6, 2.64, .38, .52, { col: [190, 194, 196], far: 10 }); Q(.06, .34, .5, 3.3, .72, 1.02, { tex: T.kitchen, fit: true, rep: 2 }); Q(.18, .36, 1.7, 1.9, .38, .46, { col: [150, 54, 40], far: 10 });
        Q(.7, 1.25, .08, .55, 0, .82, { tex: T.fridge, fit: true, solid: true }); use(...W(.98, .7), 'l3fridge', {}); table(2.3, 2.1, .62, .4); chair(2, 1.5, 0, -1); chair(2.6, 1.5, 0, -1); chair(2, 2.7, 0, 1); chair(2.6, 2.7, 0, 1); for (const u of [2, 2.6]) Q(u - .08, u + .08, 1.95, 2.1, .28, .295, { col: [226, 226, 220], far: 8 }); price(...W(2.3, 2.2), .28);
      } else if (kind === 'study') {
        Q(.08, .42, .7, 2.9, 0, 1.02, { tex: T.books, fit: true, rep: 2, solid: true }); use(...W(.5, 1.8), 'l3book', { k: ri(0, 9) }); table(2, .45, .72, .3, .3); Q(1.75, 2.25, .3, .33, .36, .64, { tex: T.tvOff, fit: true }); Q(1.95, 2.05, .28, .36, .3, .36, dk); Q(1.8, 2.2, .45, .56, .3, .312, dk); chair(2, 1, 0, 1); lamp(3.1, .4); Q(1.1, 2.9, 1.3, 2.9, 0, .006, { tex: pk(T.rug), ts: 72 }); Q(1.5, 2.1, 2, 2.6, .04, .2, { tex: cl, solid: true }); Q(1.5, 2.1, 2.5, 2.62, .2, .44, { tex: cl }); sit(1.8, 2.3, '肘掛け椅子');
      } else if (kind === 'kids') {
        for (const z of [.12, .62]) { Q(.1, .95, .6, 2.4, z, z + .06, { tex: wd, solid: z < .3 }); Q(.13, .92, .63, 2.37, z + .06, z + .14, { tex: z < .3 ? cl : cl2 }); } for (const u of [.12, .93]) for (const v of [.62, 2.38]) Q(u - .03, u + .03, v - .03, v + .03, 0, .95, { tex: wd }); for (let k = 0; k < 4; k++) Q(.96, 1, 1.9, 2.3, .15 + k * .13, .18 + k * .13, { tex: wd, far: 10 });
        for (let k = 0; k < 4; k++) Q(1.4 + k * .45, 1.8 + k * .45, .1, .45, 0, .26, { col: [[200, 90, 70], [80, 130, 170], [220, 180, 80], [100, 150, 100]][k], solid: true }); Q(1.3, 3, 1.1, 2.9, 0, .006, { tex: pk(T.rug), ts: 48 }); table(2.1, 2, .34, .34, .18); Q(2.7, 2.95, 2.5, 2.75, 0, .2, { col: [186, 140, 96] }); Q(2.74, 2.91, 2.54, 2.71, .2, .36, { col: [198, 152, 106] }); for (const u of [2.72, 2.87]) Q(u, u + .06, 2.6, 2.65, .35, .4, { col: [170, 124, 82] }); use(...W(2.8, 2.6), 'l3bear', {}); pic(0, 1.6);
      } else { Q(.08, .42, .9, 2.7, 0, .34, { tex: T.drawer, fit: true, rep: 2, solid: true }); Q(.14, .3, 1.2, 1.36, .34, .5, { col: [70, 110, 120], far: 10 }); pic(1.6); table(2.1, 1.9, .5, .95); for (const v of [1.3, 1.9, 2.5]) { chair(1.42, v, -1, 0); chair(2.78, v, 1, 0); Q(1.72, 1.88, v - .08, v + .08, .28, .294, { col: [226, 226, 220], far: 8 }); Q(2.32, 2.48, v - .08, v + .08, .28, .294, { col: [226, 226, 220], far: 8 }); } Q(1.98, 2.22, 1.78, 2.02, 1.18, 1.34, { col: [244, 220, 172], emit: .9, far: 24 }); Q(2.095, 2.105, 1.895, 1.905, 1.34, H, { col: [40, 40, 40], far: 14 }); if (R() < .4) lamps.push([...W(2.1, 1.9), .5, 3.6]); Q(1.1, 3.1, .8, 3, 0, .005, { tex: pk(T.rug), ts: 60 }); price(...W(2.1, 1.5), .28); }
    });
  }
  // ---- 家電 ----
  function l3Elec(X, Y, cx, cy) {
    paint(X, Y, X + 8, Y + 8, 3); BOX(cx - 3.6, cy - .06, cx + 3.6, cy + .06, 0, 1.3, { tex: T.dark, solid: true, far: 26 });
    for (const s of [-1, 1]) for (let k = 0; k < 6; k++) { const x = cx - 3.4 + k * 1.15; tvs.push(BOX(x, cy + s * .09 - .02, x + 1, cy + s * .09 + .02, .52, 1.1, { tex: T.tv[(k + (s > 0 ? 1 : 0)) % 3], fit: true, far: 30, show: (k + (s > 0 ? 1 : 0)) % 3 })); BOX(x + .1, cy + s * .2 - .1, x + .9, cy + s * .2 + .1, .1, .3, { tex: T.metal, far: 12 }); }
    for (let k = 0; k < 8; k++) { const x = X + .9 + k * .8; BOX(x, Y + 1, x + .56, Y + 1.5, 0, .42, { tex: T.washer, fit: true, solid: true }); BOX(x, Y + 6.5, x + .58, Y + 7, 0, .82, { tex: T.fridge, fit: true, solid: true }); price(x + .28, Y + 1.1, .42); }
    use(cx - 1, cy + .3, 'l3tv', {}); use(cx + 1, cy - .3, 'l3tv', {}); use(X + 3, Y + 1.7, 'l3cell', {}); BOX(cx - .6, Y + .4, cx + .6, Y + .44, 1.7, 2.05, { tex: T.sign([['家 電', 64, 64, 54, '#fff', 110, .5]], { bg: [44, 60, 96] }), fit: true, far: 26 });
  }
  // ---- フードコート・レストラン ----
  function l3Food(X, Y, cx, cy, rest) {
    paint(X, Y, X + 8, Y + 8, rest ? 2 : 9); BOX(X + .6, Y + 7.3, X + 7.4, Y + 7.4, 0, 1.9, { tex: rest ? T.paint[2] : T.paint[6], solid: true, far: 32 }); BOX(X + .9, Y + 6.1, X + 7.1, Y + 6.5, 0, .36, { tex: rest ? T.wood[1] : T.metal, solid: true }); BOX(X + .86, Y + 6.05, X + 7.14, Y + 6.53, .36, .385, { tex: rest ? T.wood[3] : T.white });
    for (let k = 0; k < 3; k++) BOX(X + 1.2 + k * 2, Y + 7.24, X + 2.8 + k * 2, Y + 7.29, 1, 1.7, { tex: T.menu[rest ? 2 : k & 1], fit: true, far: 34, lit: true }); for (const e of [2, 6]) lamps.push([X + e, Y + 5.6, .45, 5]);
    if (rest) ['meat', 'fish', 'soup'].forEach((k, i) => { const x = X + 1.6 + i * 2; BOX(x, Y + 6.14, x + .7, Y + 6.44, .385, .43, { col: [186, 190, 192] }); BOX(x + .04, Y + 6.17, x + .66, Y + 6.41, .43, .437, { col: { meat: [116, 66, 40], fish: [214, 200, 170], soup: [104, 128, 66] }[k] }); if (k === 'meat') for (let j = 0; j < 10; j++) BOX(x + .08 + (j % 5) * .11, Y + 6.2 + (j / 5 | 0) * .1, x + .14 + (j % 5) * .11, Y + 6.26 + (j / 5 | 0) * .1, .437, .475, { col: [134, 80, 48], far: 8 }); use(x + .35, Y + 5.95, 'l3food', { k }); });
    else for (let k = 0; k < 4; k++) { const x = X + 1.3 + k * 1.5; if (k & 1) { BOX(x + .1, Y + 6.2, x + .3, Y + 6.35, .385, .5, { col: [186, 42, 36] }); for (let j = 0; j < 6; j++) BOX(x + .11 + j * .03, Y + 6.22 + (j % 3) * .04, x + .13 + j * .03, Y + 6.24 + (j % 3) * .04, .5, .56 + (j % 2) * .03, { col: [232, 194, 84], far: 8 }); } else { BOX(x, Y + 6.12, x + .44, Y + 6.46, .385, .39, { tex: T.lid }); BOX(x + .04, Y + 6.14, x + .4, Y + 6.44, .39, .41, { tex: T.pizza, ts: 340 }); } use(x + .2, Y + 5.95, 'l3food', { k: k & 1 ? 'fries' : 'pizza' }); }
    for (let j = 0; j < 2; j++) for (let k = 0; k < 3; k++) {
      const x = X + 1.6 + k * 2.4, y = Y + 1.4 + j * 2.3; BOX(x - .42, y - .3, x + .42, y + .3, .25, .28, { tex: rest ? T.white : T.wood[0], solid: true }); if (rest) { BOX(x - .425, y - .305, x + .425, y + .305, .17, .25, { tex: T.white }); BOX(x - .03, y - .03, x + .03, y + .03, .28, .36, { col: [250, 220, 150], emit: .9 }); } else BOX(x - .04, y - .04, x + .04, y + .04, 0, .25, { tex: T.metal });
      for (const s of [-1, 1]) { BOX(x - .3, y + s * .52 - .13, x + .3, y + s * .52 + .13, .13, .17, { tex: rest ? T.cloth[1] : T.cloth[5] }); BOX(x - .28, y + s * .52 - .1, x + .28, y + s * .52 + .1, 0, .13, { tex: T.dark, far: 12 }); BOX(x - .3, y + s * .66 - .02, x + .3, y + s * .66 + .02, .17, .42, { tex: rest ? T.cloth[1] : T.cloth[5] }); } use(x, y + .55, 'l3seat', {});
    }
    BOX(cx - .9, Y + .3, cx + .9, Y + .34, 1.65, 2.05, { tex: T.sign([[rest ? 'レストラン' : 'フードコート', 64, 64, 40, '#fff', 122, .45]], { bg: rest ? [36, 66, 78] : [168, 62, 40], em: 120 }), fit: true, far: 36 });
    if (!rest) p107Stand({ BOX, use, T, X, Y, lamps });                       // クッキーの包みと電話（Level 107η への入口。js/game/level107.js）
  }
  // ---- 人の基地：棚と家具で囲った、小さな砦 ----
  function l3Base(X, Y, cx, cy, n) {
    paint(X, Y, X + 8, Y + 8, 3); const gate = n ? -1 : 1, gx = cx, gy = cy + gate * 3.6; bases.push({ x: cx, y: cy, gx, gy, gate });
    const wallB = (x0, y0, x1, y1) => { const t = R(), h = .92 + R() * .4; BOX(x0, y0, x1, y1, 0, h, { tex: t < .35 ? T.load[7] : t < .6 ? T.books : t < .8 ? T.big : T.closetB, fit: true, solid: true, far: 32 }); if (R() < .5) BOX(x0 + .08, y0 + .08, x1 - .08, y1 - .08, h, h + .26, { tex: T.lid, far: 28 }); };
    for (let k = 0; k < 7; k++) { const a = -3.6 + k * 1.03; for (const s of [-1, 1]) { wallB(cx + s * 3.6 - .24, cy + a, cx + s * 3.6 + .24, cy + a + 1); if (s === gate && Math.abs(a + .5) < .8) continue; wallB(cx + a, cy + s * 3.6 - .24, cx + a + 1, cy + s * 3.6 + .24); } }
    for (const s of [-1, 1]) BOX(gx + s * .78 - .05, gy - .28, gx + s * .78 + .05, gy + .28, 0, 1.6, { tex: T.wood[1], solid: true }); BOX(gx - .83, gy - .04, gx + .83, gy + .04, 1.35, 1.7, { tex: T.sign([['人の基地', 64, 44, 40, '#3a2a1a', 118, .5], ['夜は中へ！', 64, 96, 30, '#a03028', 118, .5]], { bg: [222, 206, 168] }), fit: true, far: 36 });
    BOX(cx - .5, cy - .3, cx + .5, cy + .3, .25, .28, { tex: T.wood[1], solid: true }); for (const [a, b] of [[-.45, -.25], [.41, -.25], [-.45, .21], [.41, .21]]) BOX(cx + a, cy + b, cx + a + .04, cy + b + .04, 0, .25, { tex: T.wood[1] }); BOX(cx - .07, cy - .07, cx + .07, cy + .07, .28, .46, { col: [255, 214, 140], emit: 1 }); lamps.push([cx, cy, .85, 6.5], [gx, gy, .5, 4]); for (const s of [-1, 1]) BOX(gx + s * .78 - .08, gy - .08 + gate * .3, gx + s * .78 + .08, gy + .08 + gate * .3, 1.05, 1.25, { col: [255, 206, 130], emit: 1, far: 36 });
    for (let k = 0; k < 3; k++) { const x = cx - 2.6 + k * 1.9, y = cy - gate * 2.5; BOX(x - .4, y - .7, x + .4, y + .7, .02, .14, { tex: T.white, solid: true }); BOX(x - .41, y - .35 * gate - .36, x + .41, y - .35 * gate + .9 * 0 + .36, .14, .19, { tex: T.cloth[(k * 2 + n) % 6] }); BOX(x - .25, y - gate * .55 - .12, x + .25, y - gate * .55 + .12, .14, .22, { tex: T.cloth[3] }); } use(cx + 1.2, cy - gate * 2, 'l3rest', {});
    BOX(cx + 2.7, cy - .5, cx + 3.2, cy + .8, 0, .7, { tex: T.goods[0], fit: true, solid: true }); BOX(cx - 3.3, cy - .4, cx - 3.26, cy + .5, .5, .96, { tex: T.map, fit: true }); use(cx - 3, cy + .05, 'l3map', {}); BOX(cx - 2.8, cy + gate * 1.6 - .3, cx - 2.3, cy + gate * 1.6 + .3, 0, .3, { tex: T.lid, solid: true });
    [[-1.3, .5 * gate, 'guide', 'stand'], [.9, .55 * gate, 'trade', 'stand'], [1.2, 2.7 * gate, 'watch', 'stand']].forEach(([dx, dy, role, pose], i) => { const x = cx + dx, y = cy + dy, dir = role === 'watch' ? 2 : gate > 0 ? 1 : 0; l3Person(K, x, y, dir, (n * 3 + i + (seed & 3)) % L61_PALS.length, 'l3talk', { role, camp: n }, i); });
  }
  // ---- 出口のある、大きな壁のかたまり ----
  function l3Core(X, Y, cx, cy, two) {
    paint(X, Y, X + 8, Y + 8, 0); const fc = two ? ['front', 'staff', 'blank', 'train'] : ['marble', 'yellow', 'wood', 'white'];
    for (const [a, b] of [[-3.8, -3.8], [.62, -3.8], [-3.8, .62], [.62, .62]]) BOX(cx + a, cy + b, cx + a + 3.18, cy + b + 3.18, 0, H, { tex: T.wall, solid: true, far: 36 });
    [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([dx, dy], k) => {
      const id = L3N_EXITS[fc[k]] && !has(fc[k]) ? '' : fc[k], at = (d, l) => [cx + dx * d - dy * l, cy + dy * d + dx * l], B = (d0, d1, l0, l1, z0, z1, o) => { const [xa, ya] = at(d0, l0), [xb, yb] = at(d1, l1); return BOX(Math.min(xa, xb), Math.min(ya, yb), Math.max(xa, xb), Math.max(ya, yb), z0, z1, { far: 34, ...o }); }, out = Math.atan2(dy, dx), bk = d => { const [x, y] = at(d, 0); return { x, y, a: out }; };
      if (id === 'marble' || id === 'yellow') {
        const t = T[id]; B(.62, 3.8, -.62, .62, 1.08, H, { tex: T.wall }); B(.62, 3.8, -.62, .62, 1.05, 1.08, { tex: t }); for (const l of [-.62, .58]) B(.7, 3.83, l, l + .04, 0, 1.08, { tex: t, solid: true }); B(.62, .72, -.62, .62, 0, 1.08, { col: id === 'yellow' ? [196, 172, 84] : [40, 40, 42], L: .5, solid: true }); B(.7, 3.84, -.6, .6, 0, .006, { tex: T.floors[id === 'yellow' ? 8 : 7].near }); for (const l of [-.68, .62]) B(3.8, 3.86, l, l + .06, 0, 1.12, { tex: id === 'yellow' ? T.wood[1] : T.metal }); const [x, y] = at(1.3, 0), s = exitU(x, y, id, bk(4.6)); s.use = ''; s.path = id; if (id === 'yellow') lamps.push([...at(2, 0), .4, 2.6]);
      } else {
        B(0, 3.8, -.62, .62, 0, H, { tex: T.wall, solid: true }); if (id === 'blank') { B(3.8, 3.84, -1.2, 1.2, .5, 1.1, { tex: T.map, fit: true }); const [x, y] = at(3.95, 0); use(x, y, 'l3board', {}); return; } if (!id) return;
        const fr = id === 'front', w = fr ? .85 : .36, h = fr ? 1.1 : .92; B(3.8, 3.84, -w - .05, w + .05, 0, h + .05, { tex: T.metal }); const [x, y] = at(3.86, 0); door(x, y, dx, dy, w, h, { front: T.dGlass, staff: T.dStaff, wood: T.dWood, white: T.dWhite, train: T.dWhite }[id]); const [ux, uy] = at(3.95, 0);
        if (id === 'staff') use(ux, uy, 'l3wc', { door: true }); else exitU(ux, uy, id, bk(4.7)); if (id === 'train') { B(3.84, 3.88, -.62, .62, 1.05, 1.36, { tex: T.sign([['電車は', 64, 40, 44, '#fff', 118, .5], ['こちら ↑', 64, 94, 40, '#ffe08a', 118, .5]], { bg: [36, 62, 112], em: 170 }), fit: true, far: 36 }); lamps.push([ux, uy, .5, 3.5]); } if (fr) { B(3.84, 3.88, -.8, .8, 1.25, 1.62, { tex: T.sign([['出 口', 64, 48, 50, '#fff', 118, .42], ['またのご来店をお待ちしております', 64, 98, 18, '#dff', 122]], { bg: [18, 116, 66], em: 190 }), fit: true, far: 40 }); lamps.push([ux, uy, .6, 5]); }
      }
    });
  }
  // ================= まとめ =================
  // 明るさ：昼と夜の 2 枚を焼いておき、消灯のときに入れ替える。床は、家具の下だけ少し暗くする
  const n = P * LR, day = new Float32Array(n * n), dayF = new Float32Array(n * n), ni = new Float32Array(n * n), sh = new Float32Array(n * n);
  for (const b of boxes) if (b.z0 < .3 && b.z1 > .03 && (b.x1 - b.x0) * (b.y1 - b.y0) > .02) for (let j = Math.floor((b.y0 - .25) * LR); j <= (b.y1 + .25) * LR; j++) for (let i = Math.floor((b.x0 - .25) * LR); i <= (b.x1 + .25) * LR; i++) { const q = ((j + n) % n) * n + (i + n) % n, x = (i + .5) / LR, y = (j + .5) / LR, d = Math.hypot(Math.max(b.x0 - x, 0, x - b.x1), Math.max(b.y0 - y, 0, y - b.y1)); sh[q] = Math.max(sh[q], .42 * Math.max(0, 1 - d / .45)); }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const y = j / LR, k = j * n + i, x = i / LR; day[k] = y < WY ? .74 + .08 * Math.cos(x * Math.PI * 2 / PITCH - 4.2) : .84 + .05 * Math.sin(x * .785) * Math.sin(y * .785); ni[k] = .055; }
  for (const [x, y, p, r] of lamps) for (let j = Math.floor((y - r) * LR); j <= (y + r) * LR; j++) for (let i = Math.floor((x - r) * LR); i <= (x + r) * LR; i++) { const d = Math.hypot((i + .5) / LR - x, (j + .5) / LR - y) / r; if (d < 1) ni[((j + n) % n) * n + (i + n) % n] += p * (1 - d) ** 2 / (.35 + d); }
  for (let k = 0; k < n * n; k++) { ni[k] = Math.min(1, ni[k]); dayF[k] = day[k] * (1 - sh[k]); }
  const map = new Uint8Array(MW * MW), w = createWorld({ name: 'level3008n', MW, MH: MW, map, rand: R, LR, lightRadius: 1, eye: .62, damp: 0, fogK: .03, fog: [112, 114, 112], wallVarRate: [1, 1], ceilStainRate: 0, panelFn: () => 0, ambient: .8, tex: { walls: [T.dark].map(withMip), floor: T.floors[0], floors: T.floors, ceil: [T.floors[0]], light: T.floors[0], deadLight: T.floors[0], doors: {} } });
  const big = src => { const N = MW * LR, o = new Float32Array(N * N), s = M * LR; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) o[j * N + i] = src[((j + n * 2 - s) % n) * n + (i + n * 2 - s) % n]; return o; };
  const niF = ni.map((v, k) => v * (1 - sh[k] * .6)); w.maps = [[big(day), big(dayF)], [big(ni), big(niF)]];
  for (let y = 0; y < MW; y++) for (let x = 0; x < MW; x++) w.floorVar[y * MW + x] = fl[((y + P - M) % P + P) % P * P + ((x + P - M) % P + P) % P];
  w.roof = { x0: 0, y0: 0, x1: MW, y1: MW, z0: H, z1: H + .02, tex: T.roofDay, ts: 32, map: true, far: 400 };
  // ここまでは区画の中の位置（0〜80）。世界の位置（40〜120）へずらす
  for (const b of boxes) { b.x0 += M; b.x1 += M; b.y0 += M; b.y1 += M; if (b.L !== undefined) b.keepL = true; }
  for (const s of sprites) { s.x += M; s.y += M; if (s.back) { s.back.x += M; s.back.y += M; } } for (const b of bases) { b.x += M; b.y += M; b.gx += M; b.gy += M; }
  Object.assign(w, { noCeil: true, wrapP: P, all: boxes, boxes: [], sprites, props: sprites, boxFar: 17, boxMin: 1.6, zones, bases, tvs, tun, lampN: lamps.length, spawn: { x: M + gap(ri(9, 15)), y: M + PASS[1], a: 0 } });
  return w;
}
// 人の形（頭つき）。いつも同じ場所にいる
function l3Person(K, x, y, dir, pal, id, o, i) {
  const q = L61_PALS[pal], s = l61Person(K.boxes, K.sprites, x, y, dir, 'stand', q, id, o); s.hidden = true; s.r = .16;
  const z = .545, fx = dir === 2 ? -1 : dir === 3 ? 1 : 0, fy = dir === 0 ? -1 : dir === 1 ? 1 : 0, hb = (h, z0, z1, col, k = 0) => K.BOX(x - h + fx * k, y - h + fy * k, x + h + fx * k, y + h + fy * k, z0, z1, { col });
  hb(.06, z, z + .14, q.skin); hb(.068, z + .1, z + .175, [[60, 44, 34], [150, 146, 140], [30, 28, 30]][i % 3], -.012);
  for (const e of [-1, 1]) { const a = x + fx * .061 + fy * e * .026, b = y + fy * .061 + fx * e * .026; K.BOX(a - .009, b - .009, a + .009, b + .009, z + .062, z + .078, { col: [24, 20, 20], far: 9 }); }
}
// 箱と置物を、カメラにいちばん近い写しの位置へ動かし、近いものだけを描く一覧に入れる
function l3Near(w) {
  const P = L3N.P, cx = cam.x, cy = cam.y, out = [];
  for (const b of w.all) {
    const mx = (b.x0 + b.x1) / 2, my = (b.y0 + b.y1) / 2, sx = Math.round((cx - mx) / P) * P, sy = Math.round((cy - my) / P) * P; if (sx) { b.x0 += sx; b.x1 += sx; } if (sy) { b.y0 += sy; b.y1 += sy; }
    if (b.hidden) continue; const d = Math.hypot(mx + sx - cx, my + sy - cy), r = Math.max(b.x1 - b.x0, b.y1 - b.y0) / 2; if (d - r < (b.far || w.boxFar) + 2.6) { b.d = d - r; out.push(b); }
  }
  out.sort((a, b) => a.d - b.d); out.push(w.roof); w.boxes = out; w.nx = cx; w.ny = cy;
  for (const s of w.props) { const sx = Math.round((cx - s.x) / P) * P, sy = Math.round((cy - s.y) / P) * P; if (sx || sy) { s.x += sx; s.y += sy; if (s.back) { s.back.x += sx; s.back.y += sy; } } }
}
// 昼と夜の明るさを入れ替える
function l3Light(w, night) {
  const T = L3T, k = night ? 1 : 0; [w.lmap, w.fmap] = w.maps[k]; for (const b of w.all) if (!b.keepL) b.L = undefined; w.roof.tex = night ? T.roofNight : T.roofDay; w.roof.L = undefined; w.night = !!night; w.fog = night ? [7, 8, 10] : [112, 114, 112];
  w.tvs.forEach((b, i) => { b.tex = b.show === undefined ? T.tvOff : night ? i % 11 === 3 ? T.tvNoise : T.tvOff : T.tv[b.show]; });
}
