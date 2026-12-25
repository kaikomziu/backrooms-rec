// ---------- Level 📦η（手作りのダンジョン）の絵・地形・物 ----------
// ・段ボール箱（2×2 マス）を 20×20 個すきまなく並べた迷路。端は反対側へつながる（40 マスで一周）
// ・壁は薄い段ボール 2 枚と、あいだの約 1 mm のすき間。マス目の壁は使わず、壁 1 枚ごとに面を組み立てる（lbEdgePart）
// ・見えている箱だけを、開口をたどって探す（lbSee）。暗いので、描く物は少なくて済む
// ・壁の状態は lbState：-1 つながった箱の中 / 0 壁 / 1 四角い開口 / 2 のぞき窓 / 3 明るい色の当て板 / 4 傷んだ壁 / 5 破れた穴 / 6 新しい壁（イベントで塞がった所）
const LB = { S: 2, N: 20, P: 40, M: 16, H: .94, T: .02 };
const lbMod = v => (v % LB.N + LB.N) % LB.N, lbSid = (i, j) => lbMod(j) * LB.N + lbMod(i);
let LBT = null;
function lbTex() {
  if (LBT) return LBT; const R = mulberry32(9127), f1 = makeFbm(5), f2 = makeFbm(4), nz = k => (R() - .5) * k, T = LBT = {};
  // 段ボールの地：縦に走る波の筋・繊維・こすれ。side：角のある側（0 左 / 1 右）を暗くする
  const card = (c, side, o = {}) => makeTex((x, y) => {
    const e = side === undefined ? 1 : side ? 1 - x / 127 : x / 127, ao = side === undefined ? 1 : Math.min(1, .5 + e * 4.2) * Math.min(1, .62 + y / 128 * 5) * Math.min(1, .5 + (127 - y) / 128 * 6);
    const v = Math.sin(x * Math.PI / 2) * 2.6 + f1(x, y) * 11 + nz(9) - Math.max(0, f2(x + (o.s || 0), y * 2) - .1) * (o.wet || 14); return c.map((q, i) => (q + v * (1 - i * .1)) * ao);
  });
  const C = [184, 138, 90], draw = (t, f) => withMip(canvasTex(t, g => { g.translate(128, 0); g.scale(-1, 1); g.textAlign = 'center'; g.textBaseline = 'middle'; f && f(g); })), ink = 'rgba(70,44,26,.72)';
  const tape = (g, x, y, w, h) => { g.fillStyle = 'rgba(214,176,112,.55)'; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(255,236,190,.28)'; if (w > h) g.fillRect(x, y + h * .2, w, 1.5); else g.fillRect(x + w * .2, y, 1.5, h); };
  const crease = (g, n) => { for (let k = 0; k < n; k++) { const x = R() * 128, y = R() * 110; g.strokeStyle = `rgba(80,50,28,${.18 + R() * .25})`; g.lineWidth = .7 + R(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - .5) * 60, y + (R() - .5) * 34); g.stroke(); } };
  const ART = [null, g => crease(g, 3),
    g => { g.strokeStyle = ink; g.fillStyle = ink; g.lineWidth = 3; for (const x of [44, 74]) { g.beginPath(); g.moveTo(x, 62); g.lineTo(x, 36); g.stroke(); g.beginPath(); g.moveTo(x - 9, 42); g.lineTo(x, 28); g.lineTo(x + 9, 42); g.fill(); } g.fillRect(30, 66, 58, 3); g.font = 'bold 15px sans-serif'; g.fillText('この面を上に', 62, 82); },
    g => { g.fillStyle = 'rgba(150,40,30,.7)'; g.font = 'bold 21px sans-serif'; g.fillText('われもの', 64, 44); g.fillText('注 意', 64, 68); g.strokeStyle = 'rgba(150,40,30,.7)'; g.lineWidth = 2.5; g.strokeRect(14, 27, 100, 56); },
    g => { tape(g, 0, 52, 128, 15); crease(g, 2); }, g => { g.fillStyle = 'rgba(110,74,44,.35)'; for (let k = 0; k < 9; k++) { g.beginPath(); g.ellipse(30 + R() * 60, 84 + R() * 30, 6 + R() * 16, 5 + R() * 10, 0, 0, 7); g.fill(); } }];
  T.wall = ART.map((f, k) => [0, 1].map(s => draw(card(C, s, { s: k * 31 }), f)));
  // 傷んだ壁：しわと、湿ったしみと、裂け目
  T.weak = [0, 1].map(s => draw(card([158, 114, 72], s, { wet: 24, s: 9 }), g => { crease(g, 16); g.strokeStyle = 'rgba(24,14,8,.85)'; g.lineWidth = 2; g.beginPath(); (s ? [[0, 56], [16, 64], [12, 80], [34, 92], [30, 112]] : [[60, 24], [78, 34], [74, 46], [104, 50], [128, 56]]).forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.stroke(); }));
  T.fresh = [0, 1].map(s => draw(card([216, 174, 122], s), g => tape(g, s ? 0 : 118, 0, 10, 128)));
  T.patch = draw(card([204, 164, 114]), g => { g.strokeStyle = 'rgba(120,84,50,.5)'; g.lineWidth = 1.5; g.strokeRect(1, 1, 126, 126); }); T.tape = draw(card([206, 168, 108])); T.plain = draw(card(C)); T.inner = draw(card([198, 156, 108]));
  // 切り口：2 枚の紙のあいだに、波形の芯
  T.cut = withMip(makeTex((x, y) => { const w = 64 + Math.sin(y * Math.PI / 8) * 40, d = Math.abs(x - w); const n = nz(14); return x < 14 || x > 113 ? [206 + n, 162 + n, 112 + n] : d < 15 ? [190 + n, 146 + n, 98 + n] : [38 + n * .4, 25 + n * .4, 15 + n * .3]; }));
  T.black = withMip(makeTex(() => [0, 0, 0])); T.solid = withMip(makeTex(() => { const v = nz(5); return [200 + v, 200 + v, 200 + v]; }));
  // 天井：箱のふた。真ん中で 2 枚が合わさり、テープで留めてある
  T.lid = [0, 1].map(k => draw(makeTex((x, y) => { const v = Math.sin(y * Math.PI / 2) * 2.4 + f1(x, y) * 10 + nz(8), e = Math.min(x, 127 - x, 127 - y) / 128, a = Math.min(1, .6 + e * 5); return [172, 128, 84].map(q => (q + v) * a); }), g => { g.fillStyle = 'rgba(30,18,10,.9)'; g.fillRect(0, 0, 128, 1.6); if (!k) tape(g, 0, 0, 128, 9); else crease(g, 5); }));
  // 床：灰色がかった茶色。固くて、へこまない。箱の境目に、黒い線
  T.floor = [0, 1, 2, 3].map(k => withMip(makeTex((x, y) => { const v = f1(x + k * 40, y) * 9 + nz(11) + Math.sin(x * Math.PI / 2) * 1.4, dx = k & 1 ? 127 - x : x, dy = k & 2 ? 127 - y : y, d = Math.min(dx, dy); if (d < 1) return [6, 4, 3]; const a = Math.min(1, .62 + d / 34); return [142, 118, 92].map(q => (q + v) * a); })));
  // ---- 物の面 ----
  T.torn = (() => { const t = withMip(makeTex((x, y) => { const v = f2(x * 2, y * 2) * 20 + nz(16); return [206 + v, 168 + v, 120 + v]; })); return t; })();
  const lab = (bg, f) => draw(makeTex(() => { const v = nz(8); return bg.map(q => q + v); }), f);
  T.snack = [lab([214, 74, 58], g => { g.fillStyle = '#f7e6a8'; g.beginPath(); g.ellipse(64, 60, 46, 30, -.1, 0, 7); g.fill(); g.fillStyle = '#a8322a'; g.font = 'bold 25px sans-serif'; g.fillText('サクほし', 64, 60); g.fillStyle = '#f7e6a8'; g.font = 'bold 13px sans-serif'; g.fillText('しおあじ', 64, 106); }),
    lab([70, 140, 90], g => { g.fillStyle = '#f4f0dc'; g.fillRect(12, 34, 104, 48); g.fillStyle = '#2f6a44'; g.font = 'bold 23px sans-serif'; g.fillText('まるもち', 64, 58); }), lab([236, 190, 70], g => { g.fillStyle = '#7a3c1a'; g.font = 'bold 22px sans-serif'; g.fillText('だがし', 64, 46); g.fillText('10えん', 64, 78); })];
  T.drink = [lab([64, 128, 196], g => { g.fillStyle = '#eef4fa'; g.fillRect(0, 40, 128, 44); g.fillStyle = '#2d5f9c'; g.font = 'bold 24px sans-serif'; g.fillText('ソーダ', 64, 62); }), lab([232, 128, 50], g => { g.fillStyle = '#fff3dc'; g.beginPath(); g.arc(64, 60, 30, 0, 7); g.fill(); g.fillStyle = '#c4601c'; g.font = 'bold 20px sans-serif'; g.fillText('みかん', 64, 60); })];
  T.mag = lab([238, 206, 74], g => { g.fillStyle = '#c23a34'; g.fillRect(0, 0, 128, 34); g.fillStyle = '#fff'; g.font = 'bold 22px sans-serif'; g.fillText('わくわく号', 64, 19); g.fillStyle = '#3a78b8'; g.beginPath(); g.arc(64, 78, 28, 0, 7); g.fill(); g.fillStyle = '#f6f0d8'; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k * .6283 - 1.57, r = k % 2 ? 9 : 21; g[k ? 'lineTo' : 'moveTo'](64 + Math.cos(a) * r, 78 + Math.sin(a) * r); } g.fill(); g.fillStyle = '#4a2a1a'; g.font = 'bold 13px sans-serif'; g.fillText('ふろくつき', 64, 118); });
  T.scr = lab([126, 146, 74], g => { g.fillStyle = '#33401e'; for (const [x, y, w, h] of [[14, 96, 100, 8], [30, 72, 26, 6], [74, 54, 26, 6], [38, 58, 10, 13], [92, 82, 9, 13]]) g.fillRect(x, y, w, h); });
  return T;
}

// ---------- 地形 ----------
function buildLevelbox(seed) {
  const R = mulberry32(seed + 7411), T = lbTex(), { N, S, P, M } = LB, NN = N * N, ri = n => R() * n | 0, mix = a => { for (let k = a.length - 1; k > 0; k--) { const t = ri(k + 1); [a[k], a[t]] = [a[t], a[k]]; } return a; };
  // ---- いくつかの箱は、つなげて広くしてある ----
  const box = new Int16Array(NN).fill(-1), boxes = []; const take = (i, j, w, h) => { for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) if (box[lbSid(i + a, j + b)] >= 0) return false; const s = []; for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) { box[lbSid(i + a, j + b)] = boxes.length; s.push(lbSid(i + a, j + b)); } boxes.push(s); return true; };
  take(0, 0, 2, 1); for (const k of mix(Array.from({ length: NN }, (_, k) => k))) { const i = k % N, j = k / N | 0, q = R(); if (box[k] >= 0) continue; if (q < .07) take(i, j, 2, 2); else if (q < .2) take(i, j, 2, 1); else if (q < .33) take(i, j, 1, 2); } for (let k = 0; k < NN; k++) if (box[k] < 0) take(k % N, k / N | 0, 1, 1);
  // ---- 壁：E[0] は x=i*S の縦の壁（i-1 と i のあいだ）、E[1] は y=j*S の横の壁 ----
  const E = [[], []], all = []; for (let d = 0; d < 2; d++) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const b = lbSid(i, j), a = d ? lbSid(i, j - 1) : lbSid(i - 1, j), e = { d, i, j, a, b, id: all.length, kind: 0, c: (R() - .5) * .44, w: .4 + R() * .06, z0: 0, z1: .72 + R() * .07, fl: R() < .56 ? 0 : R() < .5 ? 1 : 2, sd: R() < .5 ? 1 : -1, h: R() * 1000, broken: false, hit: 0 }; if (box[a] === box[b]) e.kind = -1; E[d].push(e); all.push(e); }
  // ---- 全部の箱がつながるまで開口を切り、少し余分に開ける ----
  const up = boxes.map((_, k) => k), root = k => up[k] === k ? k : (up[k] = root(up[k])), pair = new Set();
  for (const e of mix(all.slice())) { if (e.kind) continue; const p = box[e.a], q = box[e.b], u = root(p), v = root(q), key = p < q ? p * 1000 + q : q * 1000 + p; if (u === v && (R() > .2 || pair.has(key))) { const t = R(); if (t < .11) { e.kind = 2; e.w = .15 + R() * .06; e.z0 = .4 + R() * .06; e.z1 = e.z0 + .2 + R() * .06; } else if (t < .27) e.kind = 3; else if (t < .36) e.kind = 4; continue; } up[u] = v; e.kind = 1; pair.add(key); }
  // ---- 落ちている物。懐中電灯がいちばん多い ----
  const items = [], cor = [], used = new Set([0, 1]); for (let k = 2; k < NN; k++) cor.push(k); mix(cor);
  const put = (o, k, a, b, q = {}) => { const g = { o, id: items.length, i: k % N, j: k / N | 0, a, b, r: R() * 6.28, v: ri(6), sid: k, ...q }; items.push(g); return g; }, some = (o, n, q) => { for (let c = 0; c < n && cor.length; c++) { const k = cor.pop(); used.add(k); put(o, k, (R() < .5 ? -1 : 1) * (.66 + R() * .08), (R() < .5 ? -1 : 1) * (.66 + R() * .08), q && q(c)); } };
  put('torch', 1, .68, -.62, { on: true, r: 2.4 }); some('torch', 27, c => ({ on: c % 3 === 0 })); some('snack', 17); some('drink', 11); some('mag', 4); some('game', 2); some('cart', 3); some('scrap', 26);
  // 行き先の階層ができたら現れる物
  const has = L => l20Has(L); if (has(LBX.sleep)) some('bed', 3); if (has(LBX.face) || has(LBX.kana) || has(LBX.sun)) some('crayon', 6); if (has(LBX.phone)) some('phone', 3);
  // ---- 世界 ----
  const MW = P + M * 2, map = new Uint8Array(MW * MW), dark = T.black; for (let k = 0; k < MW; k++) map[k] = map[(MW - 1) * MW + k] = map[k * MW] = map[k * MW + MW - 1] = T_WALL;
  const w = createWorld({ name: 'levelbox', MW, MH: MW, map, rand: R, LR: 1, fogK: .07, eye: .56, fog: [7, 5, 3], ambient: .05, damp: 0, lightRadius: 1, ceilStainRate: 0, tex: { walls: [dark, dark, dark], floor: T.floor[0], floors: T.floor, ceil: [dark], light: dark, deadLight: dark, doors: {} }, floorVarFn: (x, y) => (x & 1) | (y & 1) << 1, panelFn: () => 0 });
  Object.assign(w, { wrapP: P, ship: true, far: 20, ceilMask: new Uint8Array(MW * MW), pit: new Uint8Array(MW * MW), sidOf: Uint16Array.from({ length: MW * MW }, (_, k) => lbSid(k % MW >> 1, (k / MW | 0) >> 1)), box, boxes, E, edges: all, items, gone: new Uint8Array(NN), loose: new Float32Array(NN), sag: new Float32Array(NN), dmg: new Uint8Array(boxes.length), fix: new Map(), parts: [], panes: [], wraiths: [], beams: [], lights: [], amb: .05, slotP: [], sprites: [], spawn: { x: P + .75, y: P + 1, a: -.12 } });
  for (const g of items) { g.s = { x: 0, y: 0, z: 0, w: .1, h: .1, hidden: true, noShadow: true, use: '', g }; w.sprites.push(g.s); }
  w.blockFn = (x, y, r) => lbBlock(w, x, y, r); w.sampleFn = (x, y) => lbFloorL(w, x, y); return w;
}

// ---------- 壁の状態と、通れる範囲 ----------
function lbState(w, e) { if (e.kind < 0) return w.gone[e.a] ? 0 : -1; const g = w.gone[e.a] + w.gone[e.b]; if (g) return g === 1 && e.sealB ? 5 : g === 1 ? 6 : 0; const f = w.fix.get(e.id); if (e.broken) return 5; return f === undefined ? e.kind : f; }
// 開いている横の範囲（壁の中心から）。無ければ null
function lbHole(st, e) { return st === -1 ? [-1, 1] : st === 1 || st === 2 ? [e.c - e.w, e.c + e.w] : st === 5 ? [e.c - .4, e.c + .4] : null; }
const lbPass = st => st === -1 || st === 1 || st === 5;
const lbEdge = (w, d, i, j) => w.E[d][lbMod(j) * LB.N + lbMod(i)];
function lbBlock(w, x, y, r) {
  const q = r * .8, { S, T } = LB;
  for (let d = 0; d < 2; d++) { const u = d ? y : x, v = d ? x : y, k = Math.round(u / S); if (Math.abs(u - k * S) > q + T) continue; for (let n = Math.floor((v - q) / S); n <= Math.floor((v + q) / S); n++) { const e = d ? lbEdge(w, 1, n, k) : lbEdge(w, 0, k, n), st = lbState(w, e), m = n * S + 1, lo = Math.max(v - q - m, -1), hi = Math.min(v + q - m, 1); if (st === -1) continue; if (!lbPass(st) || w.gone[e.a] || w.gone[e.b]) return true; const h = lbHole(st, e); if (lo < h[0] || hi > h[1]) return true; } }
  return false;
}
// 2 点のあいだに、壁が無いか
function lbClear(w, x0, y0, x1, y1) {
  const { S } = LB; for (let d = 0; d < 2; d++) { const a = d ? y0 : x0, b = d ? y1 : x1, p = d ? x0 : y0, q = d ? x1 : y1; if (a === b) continue; for (let k = Math.ceil(Math.min(a, b) / S); k * S <= Math.max(a, b); k++) { const v = p + (q - p) * (k * S - a) / (b - a), n = Math.floor(v / S), e = d ? lbEdge(w, 1, n, k) : lbEdge(w, 0, k, n), h = lbHole(lbState(w, e), e), m = v - n * S - 1; if (!h || m < h[0] || m > h[1]) return false; } }
  return true;
}

// ---------- 明かり ----------
// w.lights：{ x, y, z, k（強さ）, c（色）, W（箱ごとの届き方） }
function lbReach(w, l) { const { S, N } = LB, I = Math.floor(l.x / S), J = Math.floor(l.y / S), key = `${I},${J},${w.rev}`; if (l.key === key) return; l.key = key; l.W = new Map([[lbSid(I, J), 1]]); let q = [[I, J, 1]]; for (let n = 0; n < 3; n++) { const o = []; for (const [i, j, k] of q) for (const [d, a, b, x, y] of [[0, i, j, i - 1, j], [0, i + 1, j, i + 1, j], [1, i, j, i, j - 1], [1, i, j + 1, i, j + 1]]) { const st = lbState(w, lbEdge(w, d, a, b)); if (!lbHole(st, w.E[0][0])) continue; const v = k * (st === -1 ? .95 : st === 2 ? .14 : .42), s = lbSid(x, y); if ((l.W.get(s) || 0) < v) { l.W.set(s, v); o.push([x, y, v]); } } q = o; } }
function lbFloorL(w, x, y) {
  const { S } = LB; let v = w.amb; if (w.lights.length) { const s = lbSid(Math.floor(x / S), Math.floor(y / S)); for (const l of w.lights) { const k = l.W && l.W.get(s); if (!k) continue; const dx = l.x - x, dy = l.y - y, d2 = dx * dx + dy * dy + .05; v += l.k * k * (.35 + .65 * Math.min(1, l.z * 3 / Math.sqrt(d2 + l.z * l.z))) / (1 + d2 * 1.1); } } return v;
}
// 部品の面に、いまの明かりを当て直す（明かりが変わったときだけ）
function lbLight(w, p) {
  let key = w.amb.toFixed(2); const S = []; for (const l of w.lights) { let k = 0; for (const s of p.sids) k = Math.max(k, l.W && l.W.get(s) || 0); if (k > .02) { S.push([l, k]); key += `|${l.x.toFixed(1)},${l.y.toFixed(1)},${(l.k * k).toFixed(2)}`; } } key += p.I + ',' + p.J; if (p.lk === key) return; p.lk = key;
  for (const q of p.q) { if (q.glow) continue; const b = w.amb * (.86 + q.nz * .1); for (let v = 0; v < 4; v++) { let r = b, g = b, u = b; const x = q.P[v * 3], y = q.P[v * 3 + 1], z = q.P[v * 3 + 2]; for (const [l, k] of S) { const dx = l.x - x, dy = l.y - y, dz = l.z - z, d2 = dx * dx + dy * dy + dz * dz + .02, c = (dx * q.nx + dy * q.ny + dz * q.nz) / Math.sqrt(d2), a = l.k * k * (q.two ? .7 : Math.max(.1, c * .8 + .2)) / (1 + d2 * 1.1); r += a * l.c[0]; g += a * l.c[1]; u += a * l.c[2]; } q.L[v * 3] = r; q.L[v * 3 + 1] = g; q.L[v * 3 + 2] = u; } }
}

// ---------- 壁 1 枚を組み立てる ----------
const lbKit = w => l2Kit(w, [], () => 0), LBW = [200, 200, 200];
function lbEdgePart(w, e, I, J) {
  const T = lbTex(), K = lbKit(w), { S, H, T: th } = LB, st = lbState(w, e), d = e.d, X = I * S, Y = J * S, h = (a, b = 0) => l2Hash(e.h + a * 3.7, b, 5), P = d ? (a, n, z) => [X + 1 + a, Y + n, z] : (a, n, z) => [X + n, Y + 1 + a, z], N = d ? s => [0, s, 0] : s => [s, 0, 0], tn = d ? 172 : 204;
  // rt：その面を見たとき、a が右へ増えるなら 1
  const rt = s => (d ? s > 0 : s < 0), shade = [tn, tn, tn];
  const face = (s, a0, a1, z0, z1, tx, n = th) => { if (a1 - a0 < .004 || z1 - z0 < .004) return; for (const [lo, hi, hf] of [[Math.max(a0, -1), Math.min(a1, 0), 0], [Math.max(a0, 0), Math.min(a1, 1), 1]]) { if (hi - lo < .003) continue; const r = rt(s), L = r ? lo : hi, Q = r ? hi : lo, u = a => { const f = a + 1 - hf; return Math.min(.999, Math.max(0, r ? f : 1 - f)); }, v = z => Math.min(.999, 1 - z / H), side = hf === (r ? 1 : 0) ? 1 : 0; K.quad([P(L, s * n, z1), P(Q, s * n, z1), P(Q, s * n, z0), P(L, s * n, z0)], [u(L), v(z1), u(Q), v(z1), u(Q), v(z0), u(L), v(z0)], N(s), tx(s, hf, side), shade); } };
  const pickW = (s, hf, side) => { const q = h(s + 3, hf); return T.wall[q < .4 ? 0 : q < .62 ? 1 : q < .7 ? 2 : q < .77 ? 3 : q < .9 ? 4 : 5][side]; }, wtx = st === 4 ? (s, hf, side) => T.weak[side] : st === 6 || (st === 5 && e.sealB) ? (s, hf, side) => T.fresh[side] : pickW;
  const two = () => { K.Q[K.Q.length - 1].two = true; };
  // 切り口：紙 2 枚ぶんと、あいだの黒いすき間。a が一定（縦）か、z が一定（横）
  const cutV = (a, z0, z1, s) => { for (const n of [-1, 1]) K.quad([P(a, n * .005, z1), P(a, n * th, z1), P(a, n * th, z0), P(a, n * .005, z0)], [0, z1 * 5, .99, z1 * 5, .99, z0 * 5, 0, z0 * 5], d ? [s, 0, 0] : [0, s, 0], T.cut, LBW); K.quad([P(a, -.005, z1), P(a, .005, z1), P(a, .005, z0), P(a, -.005, z0)], [0, 0, 1, 0, 1, 1, 0, 1], d ? [s, 0, 0] : [0, s, 0], T.black); };
  const cutH = (a0, a1, z, s) => { for (const n of [-1, 1]) K.quad([P(a0, n * .005, z), P(a0, n * th, z), P(a1, n * th, z), P(a1, n * .005, z)], [0, a0 * 5, .99, a0 * 5, .99, a1 * 5, 0, a1 * 5], [0, 0, s], T.cut, LBW); K.quad([P(a0, -.005, z), P(a0, .005, z), P(a1, .005, z), P(a1, -.005, z)], [0, 0, 1, 0, 1, 1, 0, 1], [0, 0, s], T.black); };
  const slab = (s, a0, a1, z0, z1, n0, n1, tx, col, uv = 1) => { const r = rt(s), L = r ? a0 : a1, Q = r ? a1 : a0; K.quad([P(L, s * n1, z1), P(Q, s * n1, z1), P(Q, s * n1, z0), P(L, s * n1, z0)], [0, 0, .999 * uv, 0, .999 * uv, .999 * uv, 0, .999 * uv], N(s), tx, col); for (const [a, q] of [[a0, -1], [a1, 1]]) K.quad([P(a, s * n0, z1), P(a, s * n1, z1), P(a, s * n1, z0), P(a, s * n0, z0)], [0, z1 * 5, .99, z1 * 5, .99, z0 * 5, 0, z0 * 5], d ? [q, 0, 0] : [0, q, 0], T.cut, LBW); K.quad([P(a0, s * n0, z1), P(a0, s * n1, z1), P(a1, s * n1, z1), P(a1, s * n0, z1)], [0, 0, .99, 0, .99, a1 * 5, 0, a1 * 5], [0, 0, 1], T.cut, LBW); };
  const tapeS = (s, a0, a1, z0, z1, n) => { const r = rt(s), L = r ? a0 : a1, Q = r ? a1 : a0; K.quad([P(L, s * n, z1), P(Q, s * n, z1), P(Q, s * n, z0), P(L, s * n, z0)], [0, 0, a1 - a0, 0, a1 - a0, z1 - z0, 0, z1 - z0], N(s), T.tape, [206, 202, 190]); };
  const sides = [-1, 1].filter(s => !w.gone[s < 0 ? e.a : e.b]);
  if (st === 0 || st === 3 || st === 4 || st === 6) { for (const s of sides) { face(s, -1, 1, 0, H, wtx); if (st === 3 && s === e.sd) { const c = e.c * .6, z1 = .7 + h(9) * .08; slab(s, c - .36, c + .36, .015, z1, th, th + .014, T.patch, [172, 172, 172]); tapeS(s, c - .1, c + .1, z1 - .03, z1 + .05, th + .017); tapeS(s, c - .41, c - .32, .3, .38, th + .017); tapeS(s, c + .32, c + .41, .42, .5, th + .017); } if (st === 6) { tapeS(s, -.97, .97, .44, .5, th + .003); tapeS(s, -.03, .03, 0, H, th + .004); } if (h(20 + s) < .16 && st === 0) tapeS(s, -.5 + h(21) * .4, .1 + h(22) * .5, .18 + h(23) * .5, .24 + h(23) * .5, th + .003); } }
  else if (st === 1 || st === 2) {
    const a0 = e.c - e.w, a1 = e.c + e.w, z0 = st === 2 ? e.z0 : 0, z1 = e.z1;
    for (const s of sides) { face(s, -1, a0, 0, H, wtx); face(s, a1, 1, 0, H, wtx); face(s, a0, a1, z1, H, wtx); if (z0) face(s, a0, a1, 0, z0, wtx); } cutV(a0, z0, z1, 1); cutV(a1, z0, z1, -1); cutH(a0, a1, z1, -1); if (z0) cutH(a0, a1, z0, 1);
    // 折り返したふた。切り口は波形、端はちぎれている
    const n = st === 2 ? 4 : 7, s = e.sd, fl = st === 2 ? 0 : e.fl, strip = (A, B, u0, u1, L) => { K.quad([A[0], A[1], B[1], B[0]], [u0, 0, u1, 0, u1, L, u0, L], fl ? N(s) : [0, 0, -1], T.inner, fl ? shade : [186, 186, 186]); two(); };
    for (let k = 0; k < n; k++) {
      const t0 = k / n, t1 = (k + 1) / n, q0 = h(40 + k), q1 = h(41 + k);
      if (fl === 0) { const lim = H - z1 - .012, L0 = .2 + .12 * q0, L1 = .2 + .12 * q1, sl = Math.min(.5, lim / .32), at = (t, L) => P(a0 + (a1 - a0) * t, s * (th + L), z1 + L * sl); strip([P(a0 + (a1 - a0) * t0, s * th, z1), P(a0 + (a1 - a0) * t1, s * th, z1)], [at(t0, L0), at(t1, L1)], t0 * .8, t1 * .8, L0); const o = at(t0, L0), p = at(t1, L1), lift = v => [v[0], v[1], v[2] - .017]; K.quad([o, p, lift(p), lift(o)], [0, t0 * 4, 0, t1 * 4, .99, t1 * 4, .99, t0 * 4], N(s), T.cut, LBW); two(); }
      else if (fl === 1) { const c = e.h % 1 < .5 ? 1 : -1, ax = c > 0 ? a1 : a0, z = t => z1 * t + .004, L = q => .3 + .1 * q, at = (t, l) => P(ax + c * l * .94, s * (th + l * .3), z(t)), o = at(t0, L(q0)), p = at(t1, L(q1)); if (Math.abs(ax) + .42 > .99) continue; strip([P(ax, s * th, z(t0)), P(ax, s * th, z(t1))], [o, p], t0 * .8, t1 * .8, L(q0)); const m = v => d ? [v[0], v[1] - s * .017, v[2]] : [v[0] - s * .017, v[1], v[2]]; K.quad([o, p, m(p), m(o)], [0, t0 * 4, 0, t1 * 4, .99, t1 * 4, .99, t0 * 4], d ? [c, 0, 0] : [0, c, 0], T.cut, LBW); two(); }
      else { const L0 = .42 + .16 * q0, L1 = .42 + .16 * q1, at = (t, l, z) => P(a0 + .02 + (a1 - a0 - .04) * t, s * (th + l), z); K.quad([at(t0, 0, .012), at(t1, 0, .012), at(t1, L1, .02), at(t0, L0, .02)], [t0 * .8, 0, t1 * .8, 0, t1 * .8, L1, t0 * .8, L0], [0, 0, 1], T.inner, [176, 176, 176]); two(); K.quad([at(t0, L0, .02), at(t1, L1, .02), at(t1, L1, 0), at(t0, L0, 0)], [0, t0 * 4, 0, t1 * 4, .99, t1 * 4, .99, t0 * 4], N(s), T.cut, LBW); two(); }
    }
  } else if (st === 5) {      // 破れた穴：ふちはぎざぎざで、紙がめくれている
    const a0 = e.c - .5, a1 = e.c + .5, n = 10, zt = k => k <= 0 || k >= n ? .3 + h(60 + k) * .1 : .66 + h(60 + k) * .14, zb = k => k <= 0 || k >= n ? .3 : k === 1 || k === n - 1 ? .06 : h(80 + k) * .035;
    for (const s of sides) { face(s, -1, a0, 0, H, wtx); face(s, a1, 1, 0, H, wtx); for (let k = 0; k < n; k++) { const x0 = a0 + k / n, x1 = x0 + 1 / n, r = rt(s), g = (A, B, z) => Math.min(.999, 1 - z / H), qd = (za0, za1, zb0, zb1) => { const V = [[x0, za0], [x1, za1], [x1, zb1], [x0, zb0]], hf = (x0 + x1) / 2 > 0 ? 1 : 0, tx = wtx(s, hf, hf === (r ? 1 : 0) ? 1 : 0), O = r ? V : [V[1], V[0], V[3], V[2]]; K.quad(O.map(([a, z]) => P(a, s * th, z)), O.flatMap(([a, z]) => [Math.min(.999, Math.max(0, r ? a + 1 - hf : hf - a)), Math.min(.999, 1 - z / H)]), N(s), tx, shade); }; qd(H, H, zt(k), zt(k + 1)); qd(zb(k), zb(k + 1), 0, 0); } }
    for (let k = 0; k < n; k++) { const x0 = a0 + k / n, x1 = x0 + 1 / n, s = h(100 + k) < .5 ? 1 : -1, L = .04 + h(110 + k) * .1; K.quad([P(x0, 0, zt(k)), P(x1, 0, zt(k + 1)), P(x1 - .02, s * L, zt(k + 1) - L * .8), P(x0 + .02, s * L, zt(k) - L * .6)], [0, 0, .3, 0, .3, .3, 0, .3], N(s), T.torn, shade); two(); }
    for (let k = 0; k < 7; k++) { const a = e.c - .4 + h(120 + k) * .8, s = h(130 + k) < .5 ? 1 : -1; if (!sides.includes(s)) continue; const n0 = s * (.1 + h(140 + k) * .3), r = .05 + h(150 + k) * .07, q = h(160 + k) * 3, V = (i, j) => P(a + Math.cos(q) * i * r - Math.sin(q) * j * r, n0 + Math.sin(q) * i * r + Math.cos(q) * j * r, .006 + .012 * (i > 0 ? 1 : 0)); K.quad([V(-1, -.7), V(.8, -1), V(1, .6), V(-.7, 1)], [0, 0, .2, 0, .2, .2, 0, .2], [0, 0, 1], T.torn, [180, 180, 180]); two(); }
  }
  return { x: X + (d ? 1 : 0), y: Y + (d ? 0 : 1), r: 1.1, far: 20, q: K.Q, sids: [e.a, e.b] };
}

// ---------- 箱 1 個の天井（ふた）と、中の物 ----------
function lbSlotPart(w, I, J) {
  const T = lbTex(), K = lbKit(w), { S, H } = LB, s = lbSid(I, J), X = I * S, Y = J * S, sg = w.sag[s], gap = w.loose[s] * .052, n = sg > .01 ? 6 : 4, hz = (a, b) => l2Hash(s + a * 1.7, b, 9), vert = hz(1, 1) < .5;
  const Z = (a, b) => H + gap - (.012 + .022 * hz(2, 2)) * Math.sin(a * Math.PI) * Math.sin(b * Math.PI) - sg * .5 * Math.pow(Math.sin(a * Math.PI) * Math.sin(b * Math.PI), .6) * (.8 + .2 * Math.sin(a * 9 + b * 7));
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const V = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => [a / n, b / n]), uv = ([a, b], cb) => { const p = vert ? b : a, q = vert ? a : b, lo = cb < .5; return [Math.min(.999, Math.max(0, p)), Math.min(.999, lo ? 1 - q * 2 : q * 2 - 1)]; }, cb = vert ? (i + .5) / n : (j + .5) / n; K.quad(V.map(([a, b]) => [X + a * S, Y + b * S, Z(a, b)]), V.flatMap(v => uv(v, cb)), [0, 0, -1], T.lid[hz(3, 3) < .6 ? 0 : 1], [176, 176, 176]); if (sg) K.Q[K.Q.length - 1].two = true; }
  for (const g of w.items) if (g.sid === s && !g.took) lbItem(w, K, T, g, X + 1 + g.a, Y + 1 + g.b);
  return { x: X + 1, y: Y + 1, r: 1.45, far: 20, q: K.Q, sids: [s] };
}
// ---- 物。どれも少し使った跡がある ----
function lbItem(w, K, T, g, x, y) {
  const c = Math.cos(g.r), s = Math.sin(g.r), P = (a, b, z) => [x + c * a - s * b, y + s * a + c * b, z], D = (a, b, z) => [c * a - s * b, s * a + c * b, z], W = T.solid;
  const bx = (a0, b0, z0, a1, b1, z1, tx, col, top) => { const V = [[a0, b0], [a1, b0], [a1, b1], [a0, b1]]; for (let k = 0; k < 4; k++) { const p = V[k], q = V[(k + 1) & 3], l = Math.hypot(q[0] - p[0], q[1] - p[1]); K.quad([P(...q, z1), P(...p, z1), P(...p, z0), P(...q, z0)], [0, 0, .999, 0, .999, .999, 0, .999], D((q[1] - p[1]) / l, (p[0] - q[0]) / l, 0), tx, col); } K.quad([P(a0, b1, z1), P(a1, b1, z1), P(a1, b0, z1), P(a0, b0, z1)], [0, .999, .999, .999, .999, 0, 0, 0], [0, 0, 1], top || tx, col); };
  if (g.o === 'torch') { const col = [[190, 60, 48], [60, 96, 150], [70, 74, 78], [214, 176, 60], [90, 130, 84], [180, 180, 176]][g.v]; K.lathe(P(-.09, 0, .032), D(1, 0, 0), [[0, 0], [.02, .001], [.022, .01], [.022, .115], [.034, .14], [.036, .17], [.03, .172]], W, col, 10); K.lathe(P(.08, 0, .032), D(1, 0, 0), [[.03, 0], [0, .004]], W, g.on ? [255, 240, 200] : [120, 124, 126], 10, g.on ? [3, 2.7, 2] : null); if (g.on) for (let k = 0; k < 10; k++) K.Q[K.Q.length - 1 - k].glow = 1; bx(-.03, -.006, .05, .0, .006, .06, W, [30, 30, 30]); }
  else if (g.o === 'snack') { const t = T.snack[g.v % 3]; if (g.v % 3 === 0) { const n = 6, h = (a, b) => .045 * Math.sin(Math.max(.02, a) * Math.PI) ** .5 * Math.sin(b * Math.PI) ** .5 + .006; for (let j = 0; j < 4; j++) for (let i = 0; i < n; i++) { const V = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => [a / n, b / 4]); K.quad(V.map(([a, b]) => P(.13 - b * .26 * 1, -.09 + a * .18, h(b, a))), V.flatMap(([a, b]) => [a * .999, b * .999]), [0, 0, 1], t); K.Q[K.Q.length - 1].two = true; } for (let k = 0; k < 4; k++) K.lathe(P(.17 + k * .02, -.05 + l2Hash(g.id, k) * .12, 0), [0, 0, 1], [[.016, 0], [.016, .006], [0, .008]], W, [226, 186, 96], 7); } else { bx(-.09, -.055, 0, .09, .055, .04, W, [226, 216, 196], t); K.quad([P(-.09, -.055, .04), P(-.09, .055, .04), P(-.15, .05, .075), P(-.15, -.05, .075)], [0, 0, .5, 0, .5, .4, 0, .4], [0, 0, 1], W, [226, 216, 196]); K.Q[K.Q.length - 1].two = true; for (let k = 0; k < 3; k++) K.lathe(P(.13 + k * .03, .02 - k * .035, 0), [0, 0, 1], [[.014, 0], [.018, .012], [0, .022]], W, [[238, 150, 160], [250, 230, 150], [160, 210, 170]][k], 7); } }
  else if (g.o === 'drink') { const t = T.drink[g.v % 2], lie = g.v > 3; if (g.v % 2) K.lathe(lie ? P(-.06, 0, .034) : P(0, 0, 0), lie ? D(1, 0, 0) : [0, 0, 1], [[.028, 0], [.034, .008], [.034, .112], [.028, .124], [.026, .12], [0, .1201]], t, LBW, 12); else { const col = [132, 160, 172]; K.lathe(P(0, 0, 0), [0, 0, 1], [[0, .001], [.034, .002], [.036, .03], [.034, .05]], W, col, 12); K.lathe(P(0, 0, .05), [0, 0, 1], [[.036, 0], [.036, .06]], t, LBW, 12); K.lathe(P(0, 0, .11), [0, 0, 1], [[.035, 0], [.032, .03], [.014, .055], [.014, .064]], W, col, 12); K.lathe(P(0, 0, .172), [0, 0, 1], [[.017, 0], [.017, .018], [0, .0181]], W, [176, 178, 176], 10); } }
  else if (g.o === 'mag') { for (let k = 0; k < 6; k++) { const at = t => [-.1 + t * .2, .012 + Math.max(0, t - .55) ** 2 * .22]; const a = at(k / 6), b = at((k + 1) / 6); K.quad([P(a[0], .13, a[1]), P(b[0], .13, b[1]), P(b[0], -.13, b[1]), P(a[0], -.13, a[1])], [k / 6, .999, (k + 1) / 6 - .001, .999, (k + 1) / 6 - .001, 0, k / 6, 0], [0, 0, 1], T.mag); K.Q[K.Q.length - 1].two = true; } bx(-.1, -.13, 0, .06, .13, .011, W, [226, 222, 206], T.mag); }
  else if (g.o === 'game') { bx(-.055, -.09, 0, .055, .09, .028, W, [74, 128, 134]); K.quad([P(-.038, -.028, .0285), P(-.038, .034, .0285), P(.038, .034, .0285), P(.038, -.028, .0285)].reverse().map(p => p), [.999, .999, .999, 0, 0, 0, 0, .999], [0, 0, 1], T.scr); K.Q[K.Q.length - 1].two = true; const Q = K.Q[K.Q.length - 1]; if (g.play) { Q.glow = 1; Q.L.fill(1); } bx(-.04, -.062, .028, -.012, -.053, .034, W, [44, 44, 48]); bx(-.031, -.071, .028, -.021, -.044, .034, W, [44, 44, 48]); for (const [a, b] of [[.022, -.062], [.042, -.052]]) K.lathe(P(a, b, .028), [0, 0, 1], [[.009, 0], [.009, .006], [0, .0061]], W, [206, 168, 60], 9); K.tube([P(.05, .06, .01), P(.12, .1, .006), P(.16, .04, .006), P(.2, .06, .006)], .005, W, [50, 50, 54], 5); bx(.19, .035, 0, .24, .085, .03, W, [58, 58, 62]); }
  else if (g.o === 'cart') { bx(-.03, -.032, 0, .03, .032, .012, W, [120, 122, 128], T.snack[g.v % 3]); bx(.06, -.02, 0, .12, .044, .012, W, [96, 98, 110]); }
  else if (g.o === 'scrap') { for (let k = 0; k < 3 + g.v; k++) { const h = b => l2Hash(g.id + k * 9.1, b), r = .06 + h(1) * .1, a = (h(2) - .5) * .4, b = (h(3) - .5) * .4, q = h(4) * 3, V = (i, j) => P(a + Math.cos(q) * i * r - Math.sin(q) * j * r, b + Math.sin(q) * i * r + Math.cos(q) * j * r, .004 + k * .006 + (i > 0 ? h(5) * .05 : 0)); K.quad([V(-1, -.8), V(1, -.9), V(.9, .8), V(-1, 1)], [0, 0, .4, 0, .4, .4, 0, .4], [0, 0, 1], h(6) < .5 ? T.inner : T.torn, [184, 184, 184]); K.Q[K.Q.length - 1].two = true; } }
  else if (g.o === 'bed') { for (let k = 0; k < 4; k++) bx(-.24, -.24 - k * .004, k * .022, .24 + k * .005, .24, k * .022 + .02, T.cut, LBW, T.plain); bx(-.22, .08, .09, .1, .22, .12, W, [150, 160, 176]); }
  else if (g.o === 'crayon') { [[200, 60, 50], [60, 110, 190], [240, 196, 60], [70, 150, 80]].forEach((q, k) => K.lathe(P(-.05 + k * .03, k * .028 - .04, .008), D(.96, .28 - k * .1, 0), [[0, 0], [.008, .001], [.008, .062], [.003, .076], [0, .077]], W, q, 7)); }
  else if (g.o === 'phone') { bx(-.036, -.075, 0, .036, .075, .009, W, [40, 42, 46]); bx(-.032, -.068, .009, .032, .068, .0095, W, [70, 84, 96]); }
}

// ---------- 見えている箱と壁を集める ----------
function lbPart(w, map, key, I, J, make) { let p = map.get(key); if (!p) { p = make(); p.I = I; p.J = J; map.set(key, p); } if (p.I !== I || p.J !== J) { const dx = (I - p.I) * LB.S, dy = (J - p.J) * LB.S; for (const q of p.q) for (let k = 0; k < 12; k += 3) { q.P[k] += dx; q.P[k + 1] += dy; } p.x += dx; p.y += dy; p.I = I; p.J = J; } return p; }
function lbSee(w) {
  const { S } = LB, cx = cam.x, cy = cam.y, out = w.parts, seenS = new Set(), seenE = new Set(); out.length = 0; w.slots = seenS; w.eP ||= new Map(); w.sP ||= new Map(); let calls = 0;
  const half = Math.min(1.45, Math.atan(Math.tan(settings.fov * Math.PI / 360) / cam.zoom) + .16), a0 = cam.a - half, a1 = cam.a + half, cr = (p, q) => p[0] * q[1] - p[1] * q[0];
  const go = (I, J, l, r, from, dep) => {
    if (++calls > 500) return; const s = lbSid(I, J); if (!seenS.has(s)) { seenS.add(s); out.push(lbPart(w, w.sP, s, I, J, () => lbSlotPart(w, I, J))); }
    for (const [d, i, j, x, y, k] of [[0, I, J, I - 1, J, 0], [0, I + 1, J, I + 1, J, 1], [1, I, J, I, J - 1, 2], [1, I, J + 1, I, J + 1, 3]]) {
      if (k === from) continue; const e = lbEdge(w, d, i, j), st = lbState(w, e); if (st !== -1 && !seenE.has(e.id)) { seenE.add(e.id); out.push(lbPart(w, w.eP, e.id, i, j, () => lbEdgePart(w, e, i, j))); }
      const h = lbHole(st, e); if (!h || dep > 9 || w.gone[lbSid(x, y)]) continue; const off = Math.abs(d ? cy - j * S : cx - i * S); let L = l, Q = r;
      if (off > .07) { let p = d ? [i * S + 1 + h[0] - cx, j * S - cy] : [i * S - cx, j * S + 1 + h[0] - cy], q = d ? [i * S + 1 + h[1] - cx, j * S - cy] : [i * S - cx, j * S + 1 + h[1] - cy]; if (cr(p, q) < 0) [p, q] = [q, p]; if (cr(L, p) > 0) L = p; if (cr(q, Q) > 0) Q = q; if (cr(L, Q) <= 0 || cr(l, Q) <= 0 || cr(L, r) <= 0) continue; } go(x, y, L, Q, k ^ 1, dep + 1);
    }
  };
  go(Math.floor(cx / S), Math.floor(cy / S), [Math.cos(a0), Math.sin(a0)], [Math.cos(a1), Math.sin(a1)], -1, 0); for (const p of out) lbLight(w, p);
  // 見えていない箱の床は描かない（すき間や、破れた穴の先が、真っ暗になる）
  const { pit, sidOf } = w; for (let k = 0; k < pit.length; k++) pit[k] = seenS.has(sidOf[k]) && !w.gone[sidOf[k]] ? 0 : 1;
}
const lbDirtyE = (w, e) => w.eP && w.eP.delete(e.id), lbDirtyS = (w, s) => w.sP && w.sP.delete(s);

// ---------- 段ボールの消失 ----------
// at：中心の箱（いくつか） / keep：消さない箱。残った箱どうしは、必ず行き来できるように、足りない所へ開口を足す
function lbPlan(w, k, at, keep) {
  const { N } = LB, R = mulberry32((w.seed + k * 7919) >>> 0), gone = new Uint8Array(N * N), nb = s => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => lbSid(s % N + a, (s / N | 0) + b)), full = b => w.boxes[b].some(s => keep.has(s));
  for (const c of at) { if (full(w.box[c])) continue; let n = 0; const want = 12 + (R() * 4 | 0), Q = [w.box[c]], seen = new Set(Q); while (Q.length && n < want) { const b = Q.splice(R() * Q.length | 0, 1)[0]; for (const s of w.boxes[b]) { if (!gone[s]) n++; gone[s] = 1; } for (const s of w.boxes[b]) for (const t of nb(s)) { const q = w.box[t]; if (!seen.has(q) && !full(q)) { seen.add(q); Q.push(q); } } } }
  const up = Array.from({ length: N * N }, (_, i) => i), root = i => up[i] === i ? i : (up[i] = root(up[i])), fix = new Map(), wall = []; for (const e of w.edges) { if (gone[e.a] || gone[e.b]) continue; if (lbPass(e.kind)) up[root(e.a)] = root(e.b); else wall.push(e); }
  for (let i = wall.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [wall[i], wall[j]] = [wall[j], wall[i]]; } for (const e of wall) { const a = root(e.a), b = root(e.b); if (a !== b) { up[a] = b; fix.set(e.id, 1); } }
  // 消える箱に囲まれて、どこへもつながらない箱は、いっしょに消す（閉じ込めない）
  const size = new Map(); for (let s = 0; s < up.length; s++) if (!gone[s]) size.set(root(s), (size.get(root(s)) || 0) + 1); const main = [...size].sort((a, b) => b[1] - a[1])[0][0]; if (keep.size && root(0) !== main) { gone.fill(0); fix.clear(); } else for (let s = 0; s < up.length; s++) if (root(s) !== main) gone[s] = 1;
  return { gone, fix };
}
function lbApply(w, plan) {
  w.gone = plan ? plan.gone : new Uint8Array(LB.N ** 2); w.fix = plan ? plan.fix : new Map(); w.loose.fill(0); for (const e of w.edges) { e.sealB = false; if (e.kind === 2 && w.fix.has(e.id)) w.fix.set(e.id, 5); } w.eP = new Map(); w.sP = new Map(); w.rev = (w.rev || 0) + 1;
}
