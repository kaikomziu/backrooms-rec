// ---------- The T4g G 4M3 η（鬼ごっこ）の地形 ----------
// ・NN×NN の区画（tgSlot）が P マスおきに並ぶ。1 区画に部屋が 1 つ。真ん中の十字は、いつも空けておく（逃げるものたちの通り道）
// ・区画の間の壁に扉が 1 枚ずつ（w.edges）。閉じているあいだは壁と同じ。扉の種類（TG_GEN）で、先にできる部屋（TG_KIND）が決まる
// ・逃げるものが閉じた扉を開けると、先の区画を作り直す（tgRoom）。明るさも、その区画だけ計算し直す（tgBake）
// ・マルチプレイでは作り直さない（仲間と地形がずれるため）
const TG = { NN: 6, P: 14, C: 7, W0: 221, D0: 240 };
// セクション：n＝始まる数 / light 明るさ / fog 遠くの色 / big 部屋の広さ / out 屋外の出やすさ / run 逃げる速さ
const TG_SEC = [
  { n: 0, no: 'Ⅰ', ja: '明け方', light: .95, fog: [44, 48, 58], fogK: .05, sky: [150, 168, 200], big: 0, out: 1, run: 2.3 },
  { n: 50, no: 'Ⅱ', ja: '昼間', light: 1.2, fog: [150, 150, 130], fogK: .035, sky: [120, 176, 232], big: 0, out: 3, run: 2.42 },
  { n: 150, no: 'Ⅲ', ja: '夕暮れ', light: .72, fog: [74, 42, 26], fogK: .06, sky: [214, 120, 66], big: 1, out: .3, run: 2.32 },
  { n: 175, no: 'Ⅳ', ja: '夜間', light: .62, fog: [12, 17, 30], fogK: .09, sky: [16, 22, 44], big: 1, out: 1, run: 2.35 },
  { n: 230, no: 'Ⅴ', ja: '深夜', light: .6, fog: [18, 24, 32], fogK: .1, sky: [8, 10, 18], big: 2, out: 1, run: 2.45 },
  { n: 280, no: 'Ⅵ', ja: '明日', light: .95, fog: [70, 44, 44], fogK: .05, sky: [214, 150, 140], big: 0, out: 1, run: 2.28 },
  { n: 290, no: 'Ⅶ', ja: '赤口', light: .8, fog: [120, 12, 8], fogK: .13, sky: [190, 20, 12], big: 1, out: 2, run: 3.0 },
];
const tgSecOf = n => { let k = 0; TG_SEC.forEach((s, i) => { if (n >= s.n) k = i; }); return k; };
// 扉の種類：w 出やすさ / to 先にできる部屋
const TG_GEN = [
  { id: 'out', ja: '外へ出る扉', w: 5, to: ['plaza', 'hall', 'court', 'office'] },
  { id: 'door', ja: '扉', w: 6, to: ['small', 'hall', 'mall', 'office'] },
  { id: 'up', ja: '上り階段の扉', w: 3, to: ['roof', 'attic', 'plane'] },
  { id: 'down', ja: '下り階段の扉', w: 2, to: ['under', 'subway', 'sewer'] },
  { id: 'gate', ja: '搭乗口', w: 3, to: ['cabin', 'deck', 'plane'] },
  { id: 'window', ja: '窓', w: 4, to: ['court', 'roof', 'office'] },
  { id: 'rope', ja: '天井裏へのはしごの扉', w: 2, to: ['cottage', 'attic', 'ruin'] },
  { id: 'exit', ja: '非常口', w: 2, to: ['ward', 'subway', 'under'] },
  { id: 'hidden', ja: '棚の裏の扉', w: 1, to: ['store', 'tools'] },
];
// 部屋：wl 壁 / fl 床 / cl 天井 / out 屋外 / hx・hy 広さ（真ん中からのマス数。最小・最大） / put 置く物 / say はじめて入ったときの言葉
const TG_KIND = {
  hall: { wl: 1, fl: 1, cl: 1, hx: [4, 5], hy: [1, 1], lamp: 4, put: ['bench', 'ext'], say: '学校のような、長い廊下だ。……床に、窓の明かりだけが映っている。' },
  small: { wl: 0, fl: 0, cl: 0, hx: [2, 3], hy: [2, 3], lamp: 3, put: ['desk', 'shelf', 'crate'] },
  plaza: { wl: 5, fl: 4, out: 1, hx: [4, 5], hy: [4, 5], put: ['fountain', 'bench', 'planter', 'manhole'], say: '扉の先が、外だった。……どこまで行っても、塀がある。' },
  court: { wl: 1, fl: 5, out: 1, hx: [3, 4], hy: [3, 4], put: ['planter', 'bench', 'manhole', 'tree'] },
  office: { wl: 0, fl: 2, cl: 1, hx: [4, 5], hy: [3, 5], lamp: 3, put: ['desk', 'desk', 'shelf'] },
  mall: { wl: 4, fl: 1, cl: 0, hx: [4, 5], hy: [4, 5], lamp: 3, put: ['counter', 'planter', 'bench', 'glass'], say: 'ショッピングモールだ。店の明かりはついている。……店員も、客もいない。' },
  roof: { wl: 5, fl: 4, out: 1, hx: [3, 5], hy: [3, 5], put: ['ac', 'ac', 'tank', 'crate'] },
  attic: { wl: 2, fl: 3, cl: 2, hx: [2, 4], hy: [2, 3], lamp: 5, put: ['crate', 'crate', 'beam'] },
  plane: { wl: 3, fl: 2, cl: 0, hx: [5, 5], hy: [2, 2], lamp: 2, put: ['seats', 'seats'], say: '飛行機の中だ。……座席に、体温の跡だけが残っている。' },
  cabin: { wl: 3, fl: 3, cl: 0, hx: [2, 4], hy: [2, 3], lamp: 4, put: ['bed', 'crate', 'desk'] },
  deck: { wl: 3, fl: 3, out: 1, hx: [5, 5], hy: [3, 4], put: ['crate', 'rail', 'bench'], say: '船の甲板だ。波の音はする。……海は、どこにも見えない。' },
  under: { wl: 5, fl: 1, cl: 1, hx: [5, 5], hy: [2, 2], lamp: 4, put: ['pillar', 'bench', 'manhole'] },
  subway: { wl: 6, fl: 1, cl: 1, hx: [5, 5], hy: [3, 4], lamp: 3, put: ['pillar', 'bench', 'pillar'], say: '地下鉄のホームだ。……案内の時計は、針が 1 本もない。' },
  sewer: { wl: 5, fl: 6, cl: 1, hx: [4, 5], hy: [2, 3], lamp: 5, put: ['pipe', 'puddle', 'manhole'] },
  cottage: { wl: 2, fl: 3, cl: 2, hx: [2, 4], hy: [2, 4], lamp: 4, put: ['bed', 'desk', 'shelf'] },
  ruin: { wl: 7, fl: 6, cl: 2, hx: [3, 5], hy: [3, 5], lamp: 6, put: ['rubble', 'rubble', 'crate', 'puddle'] },
  ward: { wl: 6, fl: 1, cl: 0, hx: [3, 5], hy: [3, 4], lamp: 3, put: ['bed', 'bed', 'glass'] },
  store: { wl: 0, fl: 1, cl: 0, hx: [4, 5], hy: [3, 5], lamp: 2, put: ['goods', 'goods', 'counter'], item: 2, say: '食料品店だ。……値札の数字が、全部、同じ。' },
  tools: { wl: 4, fl: 4, cl: 1, hx: [4, 5], hy: [3, 5], lamp: 2, put: ['goods', 'shelf', 'crate'], item: 2 },
};
const TG_OUT = ['plaza', 'court', 'roof', 'deck'];
// 拾える物：dmg 与える傷 / reach 届くマス数 / cd 次に振れるまでの秒数 / n 使える回数
const TG_ITEM = {
  pipe: { ja: '鉄パイプ', dmg: 2, reach: 1.25, cd: .8 }, machete: { ja: '鉈', dmg: 3, reach: 1.15, cd: .75 }, hammer: { ja: '大きなハンマー', dmg: 4, reach: 1.15, cd: 1.3 },
  gun: { ja: '拳銃', dmg: 2, reach: 9, cd: .7, n: 6 }, water: { ja: 'アーモンドウォーター' }, warm: { ja: 'カイロ' }, string: { ja: '赤い糸の束' },
};

let vtagTexMemo = null;
function vtagPic(draw) {
  const cv = document.createElement('canvas'); cv.width = cv.height = TS; const g = cv.getContext('2d', { willReadFrequently: true }); draw(g);
  const d = g.getImageData(0, 0, TS, TS).data, n = TS * TS, t = { r: new Uint8Array(n), g: new Uint8Array(n), b: new Uint8Array(n) };
  for (let i = 0; i < n; i++) { t.r[i] = d[i * 4]; t.g[i] = d[i * 4 + 1]; t.b[i] = d[i * 4 + 2]; } return withMip(t);
}
function vtagTex() {
  if (vtagTexMemo) return vtagTexMemo;
  const a = makeFbm(6), b = makeFbm(9), z = k => (rnd() - .5) * k, mk = f => withMip(makeTex((x, y) => { const v = a(x, y) * 7 + b(x, y) * 5 + z(7); return f(x, y).map(c => c + v); }));
  const foot = (y, c, k) => y > 116 ? k : c, brick = (x, y, w, h, c, m) => { const r = y / h | 0, X = (x + (r & 1) * w / 2) % w; return y % h < 1.5 || X < 1.5 ? m : c.map(v => v * (.9 + ((r * 7 + ((x + (r & 1) * w / 2) / w | 0) * 5) % 5) * .05)); };
  const walls = [
    mk((x, y) => foot(y, [196, 190, 172], [112, 98, 80])),                                                      // 0 塗り壁
    mk((x, y) => brick(x, y, 32, 12.8, [150, 152, 156], [104, 106, 110])),                                      // 1 灰色のブロック
    mk((x, y) => x % 16 < 1.5 ? [74, 48, 28] : [142 + Math.sin(y * .22 + (x >> 4) * 3) * 9, 98, 60]),            // 2 板
    mk((x, y) => (x % 64 < 2 || y % 64 < 2) ? [120, 126, 132] : (x % 64 < 6 && y % 16 < 4) ? [150, 154, 158] : [198, 204, 208]),   // 3 白い鉄板
    mk((x, y) => y < 26 ? [196, 72, 58] : y > 114 ? [70, 70, 74] : x % 64 < 4 ? [150, 150, 154] : [y % 8 < 1.5 ? 146 : 182, y % 8 < 1.5 ? 148 : 184, y % 8 < 1.5 ? 150 : 186]),   // 4 店のシャッター
    mk((x, y) => (x % 64 < 1.5 || y % 64 < 1.5) ? [98, 98, 94] : [146, 146, 140]),                               // 5 打ち放し
    mk((x, y) => (x % 16 < 1.2 || y % 16 < 1.2) ? [140, 150, 146] : y > 60 && y < 76 ? [70, 132, 118] : [214, 222, 216]),          // 6 タイル
    mk((x, y) => a(x, y) + b(x, y) > .25 ? brick(x, y, 21.34, 10.67, [138, 82, 62], [92, 80, 70]) : [156, 148, 130]),               // 7 はがれた壁
  ];
  const floors = [
    mk((x, y) => [126, 104, 82]), mk((x, y) => (x % 32 < 1 || y % 32 < 1) ? [96, 100, 98] : [146, 152, 148]), mk((x, y) => [76, 84, 104]),
    mk((x, y) => y % 16 < 1.2 || (x + (y >> 4) * 45) % 128 < 1.2 ? [66, 42, 26] : [136, 94, 58]), mk((x, y) => (x % 64 < 1.5 || y % 64 < 1.5) ? [104, 102, 96] : [152, 150, 142]),
    mk((x, y) => [84, 116 + b(y, x) * 16, 58]), mk((x, y) => [96, 94, 88]),
  ];
  const ceils = [mk((x, y) => (x % 64 < 1.5 || y % 64 < 1.5) ? [150, 150, 144] : [204, 204, 196]), mk(() => [118, 120, 120]), mk((x, y) => y % 32 < 6 ? [84, 58, 36] : [124, 88, 56])];
  const lamp = withMip(makeTex((x, y) => x > 16 && x < 112 && y > 48 && y < 80 ? [255, 253, 242] : [170, 170, 164]));
  // 扉。表と裏で同じ絵
  const frame = (g, c, d) => { g.fillStyle = '#6c6a66'; g.fillRect(0, 0, 128, 128); g.fillStyle = d; g.fillRect(26, 26, 76, 102); g.fillStyle = c; g.fillRect(30, 30, 68, 98); }, sign = (g, s, c, f = '#fff') => { g.fillStyle = c; g.fillRect(30, 5, 68, 17); g.fillStyle = f; g.font = 'bold 13px sans-serif'; g.textAlign = 'center'; g.fillText(s, 64, 18); }, knob = g => { g.fillStyle = '#d8c070'; g.fillRect(88, 78, 6, 10); };
  const doors = {
    out: g => { frame(g, '#8fa6b0', '#3a4448'); g.fillStyle = '#dfeaf0'; for (const x of [34, 67]) for (const y of [34, 64, 94]) g.fillRect(x, y, 27, 26); g.fillStyle = '#3a4448'; g.fillRect(62, 30, 4, 98); g.fillRect(52, 80, 24, 4); },
    door: g => { frame(g, '#8a5a36', '#4c3220'); g.strokeStyle = '#5e3c22'; g.lineWidth = 3; g.strokeRect(38, 38, 52, 34); g.strokeRect(38, 82, 52, 38); knob(g); },
    up: g => { frame(g, '#c8c2ae', '#5a5648'); sign(g, '▲ 階段', '#33506e'); g.fillStyle = '#4a463c'; for (let i = 0; i < 6; i++) g.fillRect(36 + i * 9, 112 - i * 12, 62 - i * 9, 12); knob(g); },
    down: g => { frame(g, '#8a9690', '#39423e'); sign(g, '▼ 階段', '#6a4a2c'); g.fillStyle = '#232a27'; for (let i = 0; i < 6; i++) g.fillRect(36, 44 + i * 13, 14 + i * 8, 11); knob(g); },
    gate: g => { frame(g, '#30465e', '#1c2836'); sign(g, 'GATE', '#e0b030', '#222'); g.fillStyle = '#9fb8cc'; g.fillRect(36, 40, 24, 50); g.fillRect(68, 40, 24, 50); g.fillStyle = '#e0b030'; g.fillRect(30, 104, 68, 5); },
    window: g => { g.fillStyle = '#84827c'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#e8e6de'; g.fillRect(16, 18, 96, 100); g.fillStyle = '#a8c4d8'; g.fillRect(22, 24, 40, 88); g.fillRect(66, 24, 40, 88); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.moveTo(22, 70); g.lineTo(62, 26); g.lineTo(62, 44); g.lineTo(22, 90); g.fill(); },
    rope: g => { frame(g, '#76583a', '#3a2a1a'); g.strokeStyle = '#d8c49a'; g.lineWidth = 3; for (const x of [50, 78]) { g.beginPath(); g.moveTo(x, 30); g.lineTo(x, 128); g.stroke(); } for (let y = 40; y < 128; y += 13) { g.beginPath(); g.moveTo(50, y); g.lineTo(78, y); g.stroke(); } },
    exit: g => { frame(g, '#b8bcb6', '#50564f'); sign(g, '非常口', '#1f8a50'); g.fillStyle = '#70766e'; g.fillRect(38, 80, 52, 6); },
    hidden: g => { g.fillStyle = '#5a4028'; g.fillRect(0, 0, 128, 128); for (let r = 0; r < 5; r++) { g.fillStyle = '#2c1e12'; g.fillRect(8, 6 + r * 24, 112, 20); let x = 10; for (let k = 0; k < 16; k++) { const h = 11 + (k * 7 + r * 5) % 8; g.fillStyle = ['#8a3a34', '#3c5a78', '#6a7a44', '#a88a4a', '#5a4a70'][(k * 3 + r) % 5]; if ((k + r * 3) % 9) g.fillRect(x, 26 + r * 24 - h, 6, h); x += 7; } } },
  };
  return vtagTexMemo = { walls, floors, ceils, lamp, doors: TG_GEN.map(d => vtagPic(doors[d.id])) };
}

const tgCenter = (i, j) => ({ x: i * TG.P + TG.C + .5, y: j * TG.P + TG.C + .5 });
const tgSlotAt = (w, x, y) => { const f = v => Math.max(0, Math.min(TG.NN - 1, Math.floor((v - .5) / TG.P))); return w.slots[f(y) * TG.NN + f(x)]; };

function buildLeveltag(seed) {
  const R = mulberry32(seed), T = vtagTex(), { NN, P } = TG, MW = NN * P + 1, MH = MW, doors = {}; T.walls.forEach((t, i) => { doors[TG.W0 + i] = t; }); T.doors.forEach((t, i) => { doors[TG.D0 + i] = t; });
  const w = createWorld({
    name: 'leveltag', MW, MH, map: new Uint8Array(MW * MH).fill(TG.W0 + 5), rand: R, LR: 3, eye: .5, fogK: .05, fog: [44, 48, 58], ambient: .4, lightRadius: 1, lightPower: 1, damp: 0,
    tex: { walls: [T.walls[5], T.walls[5], T.walls[5]], floor: T.floors[0], floors: T.floors, ceil: T.ceils, light: T.lamp, deadLight: T.lamp, doors }, panelFn: () => 0,
  });
  Object.assign(w, { R, boxes: [], sprites: [], parts: [], panes: [], beams: [], wraiths: [], solids: [], slots: [], edges: [], ceilMask: new Uint8Array(MW * MH).fill(1), sky: [150, 168, 200], skyLow: [60, 66, 80], boxMin: 1.2 });
  for (let j = 0; j < NN; j++) for (let i = 0; i < NN; i++) w.slots.push({ i, j, id: j * NN + i, ...tgCenter(i, j), boxes: [], sprites: [], hz: [], edges: [], kind: '', gen: 0 });
  for (const s of w.slots) for (const [di, dj] of [[1, 0], [0, 1]]) {
    if (s.i + di >= NN || s.j + dj >= NN) continue; const o = w.slots[(s.j + dj) * NN + s.i + di], e = { a: s, b: o, ax: di ? 0 : 1, x: s.x + di * P / 2, y: s.y + dj * P / 2, gen: 0, open: false, boxes: [] };
    e.i = Math.floor(e.y) * MW + Math.floor(e.x); w.edges.push(e); s.edges.push(e); o.edges.push(e);
  }
  for (const e of w.edges) tgDoor(w, e, false, tgPickGen(R, 0));
  const st = w.slots[2 * NN + 2]; for (const s of w.slots) tgRoom(w, s, s === st ? 'hall' : tgPickKind(R, 1, 0), 0, s === st);
  w.spawn = { x: st.x - 3.2, y: st.y, a: 0 }; w.start = st; tgFlat(w); return w;
}
const tgPickGen = (R, sec) => { const m = TG_GEN.map(g => g.w * (g.id === 'out' ? Math.max(.4, TG_SEC[sec].out) : 1)), sum = m.reduce((a, b) => a + b, 0); let r = R() * sum; for (let k = 0; k < m.length; k++) if ((r -= m[k]) < 0) return k; return 1; };
function tgPickKind(R, gen, sec) {
  const to = TG_GEN[gen].to, o = TG_SEC[sec].out, m = to.map(k => TG_OUT.includes(k) ? o : 1), sum = m.reduce((a, b) => a + b, 0); let r = R() * sum; if (R() < .12) { const all = Object.keys(TG_KIND); return all[R() * all.length | 0]; }
  for (let k = 0; k < to.length; k++) if ((r -= m[k]) < 0) return to[k]; return to[0];
}
// 扉を開け閉めする。開いているときは、枠と、開いた扉の板が残る
function tgDoor(w, e, open, gen = e.gen) {
  e.open = open; e.gen = gen; w.map[e.i] = open ? 0 : TG.D0 + gen; w.floorVar[e.i] = 1; w.ceilVar[e.i] = 1; e.boxes = [];
  if (open) {
    const C = [74, 70, 64], b = (u0, u1, v0, v1, z0, z1, col, o) => e.boxes.push(e.ax ? { x0: e.x + v0, x1: e.x + v1, y0: e.y + u0, y1: e.y + u1, z0, z1, col, ...o } : { x0: e.x + u0, x1: e.x + u1, y0: e.y + v0, y1: e.y + v1, z0, z1, col, ...o });
    b(-.08, .08, -.5, -.3, 0, 1, C, { solid: true }); b(-.08, .08, .3, .5, 0, 1, C, { solid: true }); b(-.08, .08, -.3, .3, .78, 1, C); b(.08, .48, .3, .33, .01, .77, [138, 96, 62]); b(.4, .43, .28, .3, .36, .38, [210, 190, 120]);
  }
}
function tgFlat(w) { w.boxes = []; w.sprites = []; for (const s of w.slots) { for (const b of s.boxes) w.boxes.push(b); for (const p of s.sprites) w.sprites.push(p); } for (const e of w.edges) for (const b of e.boxes) w.boxes.push(b); }

// 区画を作り直す
function tgRoom(w, s, kind, sec, first) {
  const K = TG_KIND[kind], S = TG_SEC[sec], R = w.R, { P, C } = TG, ox = s.i * P, oy = s.j * P, I = (x, y) => (oy + y) * w.MW + ox + x, ri = (a, b) => a + (R() * (b - a + 1) | 0);
  let hx = Math.min(5, ri(...K.hx) + (S.big ? 1 : 0)), hy = Math.min(5, ri(...K.hy) + (S.big > 1 ? 2 : S.big && K.hy[1] > 1 ? 1 : 0)); if (K.hx[0] !== K.hy[0] && R() < .5 && !first) [hx, hy] = [hy, hx];
  Object.assign(s, { kind, sec, hx, hy, boxes: [], sprites: [], hz: [], seen: false, lamps: [] });
  for (let y = 1; y < P; y++) for (let x = 1; x < P; x++) {
    const i = I(x, y), dx = x - C, dy = y - C, room = Math.abs(dx) <= hx && Math.abs(dy) <= hy, arm = (dy === 0 && s.edges.some(e => !e.ax && (e.a === s ? dx > 0 : dx < 0))) || (dx === 0 && s.edges.some(e => e.ax && (e.a === s ? dy > 0 : dy < 0)));
    w.map[i] = room || arm ? 0 : TG.W0 + K.wl; w.floorVar[i] = K.fl; w.ceilVar[i] = K.cl || 0; w.ceilMask[i] = K.out && room ? 0 : 1; w.lightGrid[i] = 0;
    if (!K.out && room && ((dx % K.lamp) === 0 && (dy % K.lamp) === 0) && !(S.big > 1 && R() < .5)) { w.lightGrid[i] = 2; s.lamps.push([ox + x + .5, oy + y + .5]); }
  }
  tgPut(w, s, K, sec, first); tgBake(w, s, K.out ? 1 : 0);
}
// 物を置く。四隅（真ん中の十字の外）だけを使う
function tgPut(w, s, K, sec, first) {
  const R = w.R, B = (x, y, a, b, z0, z1, col, o) => s.boxes.push({ x0: s.x + x - a / 2, x1: s.x + x + a / 2, y0: s.y + y - b / 2, y1: s.y + y + b / 2, z0, z1, col, ...o }), U = (x, y, use, o) => { const p = { x: s.x + x, y: s.y + y, w: .3, h: .3, r: 0, hidden: true, tex: l61Smoke[0], use, slot: s, ...o }; s.sprites.push(p); return p; };
  const j = c => { const v = (R() - .5) * 18; return c.map(k => k + v); }, WOOD = j([128, 92, 60]), DARK = [58, 52, 48], IRON = [112, 116, 120], sol = { solid: true };
  const make = {
    bench(x, y) { for (const e of [-.42, .42]) B(x + e, y, .04, .22, 0, .14, DARK); for (let k = 0; k < 3; k++) B(x, y - .07 + k * .075, .95, .06, .14, .16, WOOD); for (let k = 0; k < 3; k++) B(x, y - .13, .95, .02, .2 + k * .05, .235 + k * .05, WOOD); B(x, y, .95, .24, 0, .01, DARK, sol); },
    desk(x, y) { B(x, y, .55, .28, .23, .25, WOOD, sol); for (const [p, q] of [[-.25, -.11], [.25, -.11], [-.25, .11], [.25, .11]]) B(x + p, y + q, .03, .03, 0, .23, DARK); B(x + .14, y, .16, .22, .1, .23, WOOD); B(x - .08, y - .04, .2, .02, .28, .4, [40, 42, 46]); B(x - .08, y - .04, .05, .05, .25, .28, DARK); B(x - .05, y + .3, .16, .16, .14, .16, [70, 74, 90]); B(x - .05, y + .3, .03, .03, 0, .14, DARK); B(x - .05, y + .375, .16, .02, .16, .32, [70, 74, 90]); },
    shelf(x, y) { for (const e of [-.3, .3]) B(x + e, y, .02, .16, 0, .66, WOOD); B(x, y, .6, .16, 0, .02, WOOD, sol); for (let k = 0; k < 4; k++) { B(x, y, .6, .16, .14 + k * .17, .155 + k * .17, WOOD); for (let q = 0; q < 5; q++) if (R() < .7) { const h = .06 + R() * .05; B(x - .22 + q * .11, y, .05 + R() * .04, .1, .155 + k * .17, .155 + k * .17 + h, [70 + R() * 120, 60 + R() * 90, 60 + R() * 90]); } } },
    crate(x, y) { const h = .2 + R() * .12; B(x, y, .34, .34, 0, h, j([150, 112, 70]), sol); for (const z of [.01, h - .035]) B(x, y, .36, .36, z, z + .03, j([110, 78, 46])); if (R() < .5) { B(x + .02, y - .03, .24, .24, h, h + .16, j([160, 122, 78])); } },
    planter(x, y) { B(x, y, .5, .3, 0, .14, [128, 124, 116], sol); B(x, y, .44, .24, .14, .15, [62, 46, 34]); for (let k = 0; k < 9; k++) B(x - .17 + (k % 5) * .085, y - .06 + (k & 1) * .11, .07, .07, .15, .24 + R() * .12, [50 + R() * 26, 104 + R() * 34, 48]); },
    tree(x, y) { B(x, y, .09, .09, 0, .6, [92, 68, 46], sol); for (let k = 0; k < 7; k++) { const a = k * 2.4, r = k ? .2 : 0; B(x + Math.cos(a) * r, y + Math.sin(a) * r, .34, .34, .5 + k * .05, .72 + k * .06, [48 + R() * 24, 96 + R() * 34, 44]); } },
    fountain(x, y) { for (const [p, q, a, b] of [[0, -.55, 1.2, .1], [0, .55, 1.2, .1], [-.55, 0, .1, 1], [.55, 0, .1, 1]]) B(x + p, y + q, a, b, 0, .15, [168, 166, 158], sol); const bad = sec === 1, ice = sec === 3 || sec === 4, c = bad ? [150, 190, 60] : ice ? [196, 220, 236] : sec === 6 ? [150, 20, 16] : [96, 146, 170]; B(x, y, 1, 1, .1, .11, c); B(x, y, .16, .16, 0, .34, [168, 166, 158], sol); B(x, y, .42, .42, .34, .38, [168, 166, 158]); B(x, y, .05, .05, .38, .56, c); for (const [p, q] of [[.2, 0], [-.2, 0], [0, .2], [0, -.2]]) B(x + p, y + q, .02, .02, .11, .36, c); if (bad || ice) s.hz.push({ x: s.x + x, y: s.y + y, r: .85, k: bad ? 'acid' : 'ice' }); },
    glass(x, y) { const hot = sec === 1, c = hot ? [226, 132, 84] : [150, 184, 196]; B(x, y, .8, .025, .04, .7, c, { solid: true, emit: hot ? .7 : 0 }); for (const e of [-.4, .4]) B(x + e, y, .03, .06, 0, .74, IRON); B(x, y, .83, .06, .7, .74, IRON); B(x, y, .83, .06, 0, .04, IRON); if (hot) s.hz.push({ x: s.x + x, y: s.y + y, r: .5, k: 'hot' }); },
    puddle(x, y) { const ice = sec === 3 || sec === 4; for (let k = 0; k < 4; k++) B(x + (R() - .5) * .4, y + (R() - .5) * .4, .4 + R() * .3, .35 + R() * .2, .002, .005 + k * .001, ice ? [150, 178, 196] : [54, 62, 62]); if (ice) s.hz.push({ x: s.x + x, y: s.y + y, r: .5, k: 'ice' }); },
    counter(x, y) { B(x, y, 1, .24, 0, .3, j([170, 160, 146]), sol); B(x, y, 1.04, .28, .3, .32, [70, 66, 64]); B(x + .28, y, .16, .14, .32, .42, [50, 52, 56]); B(x + .28, y - .02, .12, .02, .42, .5, [90, 120, 116], { emit: .5 }); },
    goods(x, y) { B(x, y, 1.1, .1, 0, .56, [150, 152, 150], sol); for (const z of [.02, .18, .34, .5]) { B(x, y, 1.1, .3, z, z + .015, [190, 190, 184]); for (let q = 0; q < 8; q++) for (const e of [-.1, .1]) if (R() < .75) B(x - .47 + q * .134, y + e, .09, .07, z + .015, z + .06 + R() * .06, [90 + R() * 140, 70 + R() * 120, 50 + R() * 110]); } B(x, y, 1.1, .3, 0, .02, DARK, sol); },
    bed(x, y) { B(x, y, .32, .68, .1, .13, IRON, sol); for (const p of [-.14, .14]) for (const q of [-.32, .32]) B(x + p, y + q, .025, .025, 0, .1, IRON); B(x, y, .3, .64, .13, .19, [214, 214, 206]); B(x, y + .08, .32, .46, .17, .2, j([104, 132, 146])); B(x, y - .24, .22, .12, .19, .22, [232, 232, 226]); for (const p of [-.15, .15]) B(x + p, y - .335, .02, .02, .1, .34, IRON); for (let k = 0; k < 4; k++) B(x - .09 + k * .06, y - .335, .012, .012, .13, .32, IRON); B(x, y - .335, .32, .02, .32, .34, IRON); },
    ac(x, y) { B(x, y, .5, .3, .03, .36, [186, 188, 184], sol); B(x, y, .54, .34, 0, .03, DARK); for (let k = 0; k < 6; k++) B(x - .1, y + .155, .24, .01, .08 + k * .04, .1 + k * .04, DARK); B(x + .16, y + .155, .14, .01, .1, .28, [70, 74, 76]); },
    tank(x, y) { for (const [p, q] of [[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]]) B(x + p, y + q, .04, .04, 0, .3, IRON); B(x, y, .4, .56, .3, .74, [196, 190, 170], sol); B(x, y, .56, .4, .3, .74, [196, 190, 170]); B(x, y, .3, .3, .74, .78, [160, 156, 140]); },
    beam(x, y) { B(x, y, .1, .1, 0, 1, [96, 66, 42], sol); B(x, y, .9, .1, .82, .92, [96, 66, 42]); },
    seats(x, y) { for (let k = -1; k < 2; k++) { const X = x + k * .42; B(X, y, .2, .5, .1, .17, [58, 76, 118], sol); B(X - .1, y, .05, .5, .15, .4, [58, 76, 118]); B(X - .1, y, .055, .3, .36, .43, [214, 214, 206]); B(X, y, .14, .44, 0, .1, DARK); for (const e of [-.26, 0, .26]) B(X, y + e, .16, .02, .17, .24, DARK); } },
    pillar(x, y) { B(x, y, .3, .3, 0, 1, [172, 176, 170], sol); B(x, y, .34, .34, 0, .06, DARK); B(x, y, .32, .32, .5, .62, [70, 132, 118]); },
    pipe(x, y) { for (const [z, c] of [[.62, [96, 72, 56]], [.78, [86, 92, 90]]]) { B(x, y, 1.4, .1, z, z + .1, c); for (const e of [-.5, .1, .6]) B(x + e, y, .05, .14, z - .02, z + .12, DARK); } B(x - .4, y, .1, .1, 0, .62, [96, 72, 56], sol); B(x - .4, y + .06, .18, .03, .3, .34, [150, 50, 40]); },
    rail(x, y) { for (let k = 0; k < 4; k++) B(x - .45 + k * .3, y, .025, .025, 0, .34, [226, 226, 220]); for (const z of [.16, .32]) B(x, y, .95, .025, z, z + .025, [226, 226, 220]); B(x, y, .95, .03, 0, .01, DARK, sol); },
    rubble(x, y) { for (let k = 0; k < 9; k++) { const a = .08 + R() * .22; B(x + (R() - .5) * .6, y + (R() - .5) * .6, a, a * (.6 + R() * .6), 0, a * (.4 + R() * .5), R() < .4 ? [138, 82, 62] : [140, 136, 126]); } B(x, y, .3, .3, 0, .1, [128, 122, 112], sol); },
    ext(x, y) { B(x, y, .07, .07, .02, .17, [186, 36, 30], sol); B(x, y, .04, .04, .17, .2, DARK); B(x + .03, y, .05, .02, .18, .2, DARK); B(x, y, .12, .12, 0, .02, IRON); },
    manhole(x, y) { for (let k = 0; k < 3; k++) { const a = [.5, .42, .3][k], b = [.3, .42, .5][k]; B(x, y, a, b, .001, .012, [78, 80, 80]); } for (let k = -2; k < 3; k++) B(x + k * .07, y, .02, .3, .012, .017, [50, 52, 52]); U(x, y, 'leveltag_hole'); },
  };
  // 置ける場所：四隅の区切り。1 か所 1.6 マス四方
  const spots = []; for (const a of [-1, 1]) for (const b of [-1, 1]) for (let x = 1.5; x + .55 <= s.hx + .5; x += 1.7) for (let y = 1.5; y + .5 <= s.hy + .5; y += 1.7) spots.push([a * x, b * y]);
  if (s.hy === 1) for (let x = 1.7; x < s.hx; x += 1.9) for (const b of [-1, 1]) spots.push([x, b * 1.25], [-x, b * 1.25]); else if (s.hx === 1) for (let y = 1.7; y < s.hy; y += 1.9) for (const a of [-1, 1]) spots.push([a * 1.18, y], [a * 1.18, -y]);
  for (let i = spots.length - 1; i > 0; i--) { const k = R() * (i + 1) | 0; [spots[i], spots[k]] = [spots[k], spots[i]]; }
  const narrow = s.hx === 1 || s.hy === 1, n = Math.min(spots.length - 1, narrow ? 3 : 2 + (spots.length * (sec === 4 ? .85 : .62) | 0)); let hole = false;
  for (let k = 0; k < n; k++) { let id = K.put[k % K.put.length]; if (id === 'manhole' && (hole || R() < .45)) id = K.put[0]; if (id === 'manhole') hole = true; if (id === 'fountain' && k) id = K.put[1]; if (narrow && (s.hx === 1 || !['bench', 'ext', 'crate'].includes(id))) id = 'ext'; make[id](...spots[k]); }
  // 拾える物
  const items = first ? ['pipe'] : [], one = () => { const r = R(); return sec === 5 && r < .5 ? 'string' : (sec === 3 || sec === 4) && r < .45 ? 'warm' : r < .62 ? 'water' : r < .75 ? 'pipe' : r < .85 ? 'machete' : r < .92 ? 'hammer' : 'gun'; }; if (!first) for (let k = 0; k < (K.item || 1); k++) if (R() < (K.item ? .9 : .42)) items.push(one());
  items.forEach((it, k) => { const [x, y] = first ? [-1.6, .9] : spots[n + k] || []; if (x === undefined) return; const n0 = s.boxes.length; tgItemBox(B, it, x, y); const u = U(x, y, 'leveltag_item', { item: it }); u.boxes = s.boxes.slice(n0); });
}
function tgItemBox(B, it, x, y) {
  if (it === 'pipe') { B(x, y, .4, .025, .01, .035, [150, 146, 138]); B(x - .19, y, .03, .04, .005, .045, [110, 84, 64]); }
  else if (it === 'machete') { B(x + .06, y, .26, .045, .01, .018, [206, 210, 212]); B(x + .06, y - .02, .26, .006, .01, .022, [240, 240, 240]); B(x - .12, y, .11, .035, .005, .03, [70, 44, 28]); }
  else if (it === 'hammer') { B(x, y, .4, .03, .02, .045, [150, 108, 66]); B(x + .2, y, .08, .17, 0, .075, [96, 98, 102]); }
  else if (it === 'gun') { B(x, y, .13, .024, .01, .035, [52, 54, 58]); B(x - .05, y + .03, .03, .07, .008, .03, [70, 52, 40]); }
  else if (it === 'water') { B(x, y, .05, .05, 0, .12, [206, 184, 146]); B(x, y, .054, .054, .035, .08, [236, 232, 220]); B(x, y, .03, .03, .12, .14, [90, 130, 170]); }
  else if (it === 'warm') { B(x, y, .1, .07, 0, .015, [214, 120, 70]); B(x, y, .06, .04, .015, .017, [240, 226, 206]); }
  else { for (let k = 0; k < 4; k++) B(x + (k - 1.5) * .02, y, .015, .1 - Math.abs(k - 1.5) * .015, .005, .07, [214, 40, 34], { emit: .8 }); B(x, y, .1, .02, .03, .04, [150, 24, 20]); }
}
// 区画の明るさ。扉が閉じているので、ほかの区画の明かりは数えない
function tgBake(w, s, out) {
  const { P } = TG, LR = w.LR, x0 = s.i * P * LR, y0 = s.j * P * LR, n = (P + 1) * LR;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = (x0 + i + .5) / LR, y = (y0 + j + .5) / LR; let L = 0; for (const [a, b] of s.lamps) { const d = (a - x) ** 2 + (b - y) ** 2; if (d < 30) L += 1 / (1 + (d + .6) * .9); }
    const ex = Math.max(0, Math.abs(x - s.x) - s.hx - .5), ey = Math.max(0, Math.abs(y - s.y) - s.hy - .5), v = (out ? .84 : .36 + .52 * (1 - Math.exp(-L * 1.6))) * (1 - Math.min(.35, (ex + ey) * .09)), k = (y0 + j) * w.LW + x0 + i; w.lmap[k] = w.fmap[k] = v;
  }
}

// 逃げるもの：光を返さない、濃淡のない黒。g：{ x, y, a 向き, ph 足の運び, run 0〜1, atk 振りかぶり 0〜1, wave 手を振る, hold 持ち物, fall 倒れ 0〜1 }
function tgMan(w, g) {
  const B = l2Kit(w, [], () => 0), T = snTex().plain, K = [1, 1, 1], c = Math.cos(g.a), s = Math.sin(g.a), sw = Math.sin(g.ph), F = g.fall || 0, lean = .13 * g.run, sink = 1 - F * .92;
  const P = (f, e, h) => { const k = f + h * (lean + F * .8); return [g.x + c * k - s * e, g.y + s * k + c * e, Math.max(.003, h * sink + Math.abs(Math.cos(g.ph)) * .014 * g.run)]; };
  const limb = (p, q, a, b) => { const d = p.map((v, i) => q[i] - v), l = Math.hypot(...d) || 1; B.lathe(p, d.map(v => v / l), [[a * .6, 0], [a, l * .12], [(a + b) * .5, l * .6], [b, l * .94], [b * .5, l]], T, K, 7); };
  for (const e of [-1, 1]) { const f = sw * e * (.05 + .15 * g.run), up = Math.max(0, -Math.cos(g.ph) * e) * (.02 + .11 * g.run), kn = P(f * .55 + .02 + up * .5, e * .04, .16 + up * .6), an = P(f - up * .5, e * .04, .03 + up); limb(P(0, e * .036, .31), kn, .042, .031); limb(kn, an, .031, .022); limb(an, P(f + .07 - up * .5, e * .045, .014 + up), .022, .014); }
  limb(P(0, 0, .27), P(0, 0, .55), .062, .072); limb(P(0, -.075, .52), P(0, .075, .52), .035, .035); limb(P(0, 0, .53), P(.008, 0, .6), .026, .024);
  B.lathe(P(.012, 0, .575), [0, 0, 1], [[.012, 0], [.036, .02], [.045, .055], [.04, .09], [.018, .112], [0, .116]], T, K, 10);
  for (const e of [-1, 1]) {
    const r = -sw * e * (.05 + .1 * g.run); let el = P(r * .5, e * .1, .41), ha = P(r + .05 * g.run, e * .1, .3 + .09 * g.run);
    if (e > 0 && g.wave) { el = P(.02, .15, .52); ha = P(.03, .14 + Math.sin(g.wave * 7) * .05, .67); } else if (e > 0 && g.atk) { const k = g.atk; el = P(.08, .09, .5 + .1 * k); ha = P(.16 - .12 * k, .08, .46 + .26 * k); }
    limb(P(0, e * .085, .52), el, .028, .022); limb(el, ha, .022, .017);
    if (e > 0 && g.hold) { const u = g.atk ? [ha[0] + c * .16, ha[1] + s * .16, ha[2] + .12] : [ha[0] + c * .1, ha[1] + s * .1, ha[2] - .1]; limb([ha[0], ha[1], ha[2]], u, .012, .012); }
  }
  return B.Q;
}
