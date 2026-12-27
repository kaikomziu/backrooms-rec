// ============================================================
//  The Backrooms Expansion City η（拡張都市 η）
//  たくさんの人と、友好的な住人が暮らす、ふつうの都市。危険度は 0（敵はいない）
//  ・場所（zone）：top 地上（展望台も同じ世界の高い所） / mall 地下街 第一層 / food 第二層 / civic 第三層 / ura 裏都市 / lab 亜階層 1 / airport 空港
//    地図は js/world/citynmap.js（外）と js/world/citynroom.js（屋内）、街の描画は js/render/citynight.js
//  ・昼夜がある（12 分で 1 日。ひとりのときは夜の 9 時から、マルチでは全員同じ時刻）。雨は、弱い雨だけ
//  ・ここにいると、だれでも優しくなる：落とし物は交番へ、迷子は遊び場へ
//  ・入口：Level 3645η（人工物）→ 展望台 ／ Level 256η（地下シェルター）→ 地下街 ／ Level 11 の地下街 → 地下街 ／ Level 20η の電車 → 地下鉄
//  ・出口：地下街の奥 → Level 11 ／ 地下鉄 → Level 3645η。ほかの行き先（CN_OUT・路線図・空港の表）は、階層ができれば自動でつながる
// ============================================================
let expcity = null, cnL = null, cnSnd = null;
const CN_DAY = 720, CN_NAME = 'THE BACKROOMS EXPANSION CITY η', CN_LINES = ['Level 3645 η', 'Level 26 η', 'Level 226 η', 'Level 810 η', 'Level 999 η'];
const CN_BUILD = { top: s => buildCnTop(s), ura: s => buildCnUra(s) }, cnMake = (z, s) => (CN_BUILD[z] || CN_ROOM[z])(s);
const CN_PLACE = { top: '地上', deck: '展望台', mall: '地下街 第一層', food: '地下街 第二層', civic: '地下街 第三層', ura: '裏都市', lab: '亜階層 1', airport: '空港' };
const cnHour = () => cnL.clock / CN_DAY * 24, cnBag = () => `（水 ${l110s.bagW}・食べ物 ${l110s.bagF}）`, cnDeck = () => cnL && cnL.zone === 'top' && cnL.deck, cnOn = L => scene === 'expcity' && cnL === L;
const cnClockNow = () => (Date.now() / 1000) % CN_DAY, cnPick = a => a[(Math.random() * a.length) | 0];

function enterExpcity(how) {
  const seed = levelSeed(), h = String(how || ''), dev = h.startsWith('dev:') ? h.slice(4).split('/') : null;
  const L = cnL = { how, seed, t: 0, zone: '', deck: false, clock: MP.active ? cnClockNow() : CN_DAY * 21 / 24, msg: {}, quiet: 0, busy: false, walk: 0, px: 0, py: 0, W: {}, lit: -1, rain: 0, rainT: 150 + Math.random() * 120, men: [], cars: [], sx: 1e9, sy: 1e9, rest: 0, heal: 40, kind: 0, wallet: 0, lost: 0, got: {}, said: {}, pa: 25, scope: false, seat: null };
  scene = 'expcity'; animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1; setLevelName('EXPANSION CITY η'); saveProgress('expcity');
  const at = dev ? [dev[0] || 'top', dev[1]] : { l256: ['mall', 'hatch'], l11: ['mall', 'l11'], train: ['civic', 'metro'], l3645: ['top', 'deck'], l43n: ['top', 'mall'] }[h] || ['top', 'deck'];
  if (at[0] === 'deck') { at[0] = 'top'; at[1] = 'deck'; } else if (at[0] === 'top' && !at[1]) at[1] = 'mall';
  cnPlace(at[0], at[1]); lastSeed = seed; if (humGain) humGain.gain.setTargetAtTime(0, actx.currentTime, .4); cnAudio();
  state = 'transition'; doGlitch(.25); fadeTo(0, 2.8); setTimeout(() => { if (cnOn(L) && state === 'transition' && !L.busy) state = 'game'; }, 1000);
  const m = { l43n: 'すき間を抜けると、大きな通りだった。……人が、車が、ふつうに行き来している。だれも、こちらを見ない。', l256: '長いはしごを下りると、にぎやかな地下街に出た。……人だ。人が、たくさんいる。', l11: '通路の先が、急に明るくなった。……人の声がする。', train: '電車が着いたのは、明るい地下鉄のホームだった。……人が、降りてくる。', l3645: '落ちたはずなのに、高い所に立っていた。……窓の下に、街の灯りが、地平線まで続いている。', rewind: '……テープはここから続いている。窓の下に、街の灯りが、地平線まで続いている。' };
  setTimeout(() => { if (cnOn(L)) { L.quiet = L.t + 7; toast(m[h] || (L.zone === 'top' && L.deck ? m.l3645.slice(m.l3645.indexOf('窓')) : '街のざわめきが聞こえる。……ここは、' + CN_PLACE[L.zone] + 'だ。'), 6); } }, 1700);
}
const cnSay = (id, s, sec = 5) => { const L = cnL; if (L.msg[id] || L.quiet > L.t) return false; L.msg[id] = true; L.quiet = L.t + sec + 2.5; toast(s, sec); return true; };
const cnNote = (s, sec = 4.5) => { cnL.quiet = cnL.t + sec + 1.5; toast(s, sec); };

// ---------- 場所を移る ----------
function cnPlace(z, at) {
  const L = cnL, w = L.W[z] || (L.W[z] = cnMake(z, L.seed)); w.seed = L.seed; L.zone = z; L.deck = z === 'top' && at === 'deck'; L.men = []; L.cars = []; if (w.city === 'cn' && !w.spots0) cnSpotBoxes(w);
  w.eye = L.deck ? CN.DECK + CN.EYE : z === 'top' || z === 'ura' ? CN.EYE : .5; expcity = w; world = w; L.lit = -1; L.sx = 1e9; L.scope = false; placePlayer(w.spawns[at] || w.spawn); L.px = cam.x; L.py = cam.y; if (L.deck) cam.pitch = -PH * .13; if (z === 'civic') cnCivic(w); cnTime(0, true); cnStreet(true); if (w.city === 'cn' && !L.deck) for (let k = 0; k < (z === 'top' ? 16 : 9); k++) cnMan(true);
}
function cnGo(z, at, text, sec = 1, snd) {
  const L = cnL; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); L.scope = false; cam.tzoom = 1; (snd || cnSteps)(); fadeTo(1, .5);
  setTimeout(() => { if (!cnOn(L)) return; cnPlace(z, at); L.busy = false; state = 'game'; fadeTo(0, .9); if (text) cnNote(text); }, 600 + sec * 700);
}
const cnSteps = () => { for (let k = 0; k < 5; k++) noiseHit(.09, 'lowpass', 260, 1, .16, k * .26); }, cnBell = () => { blip(1180, .3, 'sine', .05); setTimeout(() => blip(940, .5, 'sine', .05), 260); }, cnDoor = () => noiseHit(.3, 'bandpass', 520, 1.4, .14);
// 階層を出る。まだ無い階層なら、知らせてから元の場所へ戻す
function cnOut(name, text, back, how = 'expcity', put) {
  const L = cnL; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, 1.2); if (text) toast(text, 3.4);
  setTimeout(() => {
    if (!cnOn(L)) return; animFn = null; moveMul = 1; fxFilter = ''; if (l20Key(name)) return void l20Go(name, how); unlockMouse(); const n = name.replace(' η', 'η');
    showMsg(`<div>${n.toUpperCase().replace('Η', 'η')}</div><div class="jp">${text}<br>この先（${n}）は……まだ作られていません。</div><div class="k">PRESS ENTER</div>`, () => { if (!cnOn(L)) return; if (put) cnPlace(...put); L.busy = false; state = 'game'; fadeTo(0, 1.4); cnNote(back, 5); });
  }, 1900);
}

// ================= 時刻・天気・灯り =================
const cnDayAt = h => { const s = (a, b) => { const t = Math.max(0, Math.min(1, (h - a) / (b - a))); return t * t * (3 - 2 * t); }; return s(5, 7) * (1 - s(17.2, 19.2)); };
function cnTime(dt, hard) {
  const L = cnL, w = expcity; L.clock = MP.active ? cnClockNow() : (L.clock + dt) % CN_DAY; const h = cnHour(), ura = L.zone === 'ura', D = ura ? .35 + .65 * cnDayAt(h) : cnDayAt(h); w.windT = L.t;
  // 雨：ときどき、弱い雨が降るだけ
  L.rainT -= dt; if (L.rainT < -80) L.rainT = 220 + Math.random() * 200; const wet = L.rainT < 0 && L.rainT > -75 ? 1 : 0; L.rain += (wet - L.rain) * Math.min(1, dt * .25);
  if (w.city !== 'cn') return; w.day = D; const dusk = Math.max(0, 1 - Math.abs(h - 18.1) / 1.3) + Math.max(0, 1 - Math.abs(h - 6) / 1.2), k = 1 - L.rain * .22, n = ura ? [70, 78, 84] : [30, 25, 20], d = ura ? [500, 520, 530] : [560 * k, 590 * k, 610 * k]; for (let i = 0; i < 3; i++) w.fog[i] = n[i] + (d[i] - n[i]) * D + dusk * (1 - D * .5) * (ura ? 0 : [170, 80, 30][i]);
  w.fogK = L.deck ? .0006 + L.rain * .0009 : .0016 + L.rain * .003; w.wx = ura || L.rain < .04 ? null : { rain: L.rain * .3, wind: .25, dir: 1 }; w.boxL = .5 + D * .62;
  if (hard || Math.abs(D - L.lit) > .05) { L.lit = D; for (const b of w.boxes) if (!b.emit) b.L = undefined; }
}

// ================= 街の小物：近くのものだけ、箱で作る =================
function cnSpotBoxes(w) {
  const K = l20Kit(), B = K.BOX; for (const s of w.spots) {
    const y = s.y, n = s.ny, P = (x0, x1, a, b, z0, z1, o) => B(s.x + x0, y + Math.min(a * n, b * n), s.x + x1, y + Math.max(a * n, b * n), z0, z1, o), down = 'mall metro tokyo'.includes(s.k), two = s.t.includes('|');
    P(-.72, .72, 0, .05, 0, 1.12, { col: [58, 62, 66] }); for (const q of [-1, 1]) P(q < 0 ? -.6 : .03, q < 0 ? -.03 : .6, .05, .07, .04, .98, { col: down ? [120, 116, 104] : [255, 238, 206], emit: down ? .5 : .85 }); for (const x of [-.06, .04]) P(x, x + .02, .07, .1, .42, .62, { col: [200, 200, 196] });
    P(-1.1, 1.1, 0, .16, 1.18, two ? 1.76 : 1.62, { tex: cnSign(s.t, s.bg, s.fg, two ? 3.8 : 5), fit: true, emit: 1 }); P(-.95, .95, 0, .5, 1.12, 1.16, { col: [76, 80, 84] });
    if (down) for (const x of [-.86, .78]) P(x, x + .08, .05, .85, 0, .42, { col: [150, 152, 150], solid: true }); if (s.k === 'koban') P(-.09, .09, .16, .34, 1.7, 1.88, { col: [255, 50, 36], emit: 1.4 }); if (s.k === 'bath' || s.k === 'sushi') for (let k = 0; k < 4; k++) P(-.58 + k * .3, -.32 + k * .3, .09, .11, .72, 1, { tex: l61ClothTex, col: s.k === 'bath' ? [44, 80, 150] : [240, 234, 216] });
    K.use(s.x, y + n * .5, 'cnspot', { k: s.k, label: s.label, r: 0 });
  }
  // バスのりば（北東の歩道）
  if (w.zone === 'top') { const x = CN.C + 15.5, y = CN.C - 5.2; B(x - .02, y - .02, x + .02, y + .02, 0, .95, { col: [200, 204, 206], solid: true }); B(x - .2, y - .025, x + .2, y + .025, .8, 1.16, { tex: cnSign('バス|のりば', '#1f7a5c', '#fff', 1.1), fit: true, emit: .7 }); K.use(x, y, 'cnbus', { r: 0 }); B(x + .5, y - .24, x + 1.9, y - .04, .16, .19, { col: [150, 108, 70], solid: true }); }
  if (w.zone === 'top') { const B0 = cnDeckBoxes(w); w.deckBox = B0.boxes; w.deckUse = B0.sprites; } w.spots0 = K.boxes; w.spotUse = K.sprites;
}
function cnDeckBoxes(w) {
  const K = l20Kit(), B = K.BOX, { x, y } = w.cn.tower, z = CN.DECK, Q = (a, b, c, d, e, f, o) => B(x + a, y + b, x + c, y + d, z + e, z + f, o), T = cnRoomTex();
  Q(-4, -4, 4, 4, 1.42, 1.5, { col: [40, 42, 46], hidden: false }); Q(-1.25, -1.25, 1.25, 1.25, 0, 1.42, { tex: T.conc.near, col: [150, 150, 154] }); for (const s of [-3.95, 3.89]) { Q(-4, s, 4, s + .06, 0, .1, { col: [70, 74, 80] }); Q(s, -4, s + .06, 4, 0, .1, { col: [70, 74, 80] }); { const e = s < 0 ? .065 : -.02; Q(-4, s + e, 4, s + e + .015, .3, .315, { col: [150, 154, 158] }); Q(s + e, -4, s + e + .015, 4, .3, .315, { col: [150, 154, 158] }); } for (let k = 0; k < 5; k++) { const a = -3.98 + k * 1.98; Q(a, s, a + .05, s + .05, 0, 1.42, { col: [70, 74, 80] }); Q(s, a, s + .05, a + .05, 0, 1.42, { col: [70, 74, 80] }); } }
  Q(-.55, 1.25, .55, 1.28, 0, .95, { col: [170, 176, 182] }); Q(-.01, 1.28, .01, 1.29, 0, .95, { col: [60, 64, 68] }); Q(-.5, 1.25, .5, 1.3, 1, 1.16, { tex: cnSign('昇降機', '#26445e', '#fff', 6), fit: true, emit: 1 }); K.use(x, y + 1.4, 'cnlift', { label: '昇降機に乗る', r: 0 });
  for (const [a, b] of [[-3.4, 2.2], [3.4, -2.2], [-2.2, -3.4]]) { Q(a - .035, b - .035, a + .035, b + .035, 0, .42, { col: [90, 94, 100], solid: true }); Q(a - .13, b - .08, a + .13, b + .08, .42, .56, { col: [206, 210, 214] }); K.use(x + a, y + b, 'cnscope', { r: 0 }); }
  for (const [a, b, c, d] of [[-2.6, -1.1, -2.3, 1.1], [2.3, -1.1, 2.6, 1.1]]) { Q(a, b, c, d, .15, .18, { tex: T.wood.near, col: [150, 108, 70], solid: true }); for (const e of [b + .2, d - .25]) Q(a + .1, e, c - .1, e + .05, 0, .15, { col: [64, 66, 68] }); K.use(x + (a + c) / 2, y, 'cnseat', { r: 0 }); } for (const [a, b] of [[-1.9, -1.9], [1.9, 1.9]]) Q(a - .08, b - .08, a + .08, b + .08, 1.4, 1.42, { col: [255, 220, 170], emit: .8 });
  return K;
}
// 近くの歩道に、街灯・木・自動販売機・長椅子。動いて 4 進むたびに作りなおす（置き方は場所で決まるので、戻れば同じ）
function cnStreet(hard) {
  const L = cnL, w = expcity; if (w.city !== 'cn') return; if (!hard && Math.hypot(cam.x - L.sx, cam.y - L.sy) < 4) return; L.sx = cam.x; L.sy = cam.y;
  if (L.deck) { w.boxes = w.deckBox; w.stillUse = w.deckUse; L.still = null; cnSprites(); return; }
  const c = w.cn, G = CN_G, K = l20Kit(), B = K.BOX, mx = Math.floor(cam.x / 2), my = Math.floor(cam.y / 2), T = cnRoomTex(), ura = L.zone === 'ura', near = (x, y) => w.spots.some(s => Math.abs(s.x - x) < 1.9 && Math.abs(s.y - y) < 3) || w.zone === 'top' && Math.abs(x - CN.C - 16.4) < 2.4 && Math.abs(y - CN.C + 5) < 1.4;
  const tree = (x, y, s) => { B(x - .06, y - .06, x + .06, y + .06, 0, 1.1 * s, { tex: T.wood.near, col: [104, 82, 62], solid: true }); for (let k = 0; k < 6; k++) { const a = k * 2.4 + x, r = k ? .34 * s : 0, z = (1 + (k % 3) * .26) * s, q = .36 * s; B(x + Math.cos(a) * r - q, y + Math.sin(a) * r - q, x + Math.cos(a) * r + q, y + Math.sin(a) * r + q, z, z + .5 * s, { tex: T.leaf.near }); } };
  for (let j = -13; j <= 13; j++) for (let i = -13; i <= 13; i++) {
    const X = mx + i, Y = my + j, k = ((Y & c.M) * c.N) + (X & c.M), g = c.gt[k], a = c.ac[k] & 15, rw = c.ac[k] >> 4, h = cnH(X, Y, 77); if (c.ht[k] > .3 || c.ht[k] < -.3) continue;
    if (g === G.park || g === G.lawn) { if (h < .085) tree(X * 2 + .6 + h * 8, Y * 2 + 1, .9 + h * 5); else if (h > .985) { B(X * 2, Y * 2 + .8, X * 2 + 1.5, Y * 2 + 1.05, .16, .19, { tex: T.wood.near, col: [150, 108, 70], solid: true }); K.use(X * 2 + .75, Y * 2 + .9, 'cnuse', { k: 'bench', label: '長椅子に座って、ひと休みする', r: 0 }); } continue; }
    if (g === G.lot) { if (h < .16) cnCarBoxes(B, X * 2 + 1, Y * 2 + 1, 1, CN_CAR[(h * 97 | 0) % 6], .84, true); if (h < .05) K.use(X * 2 + 1.7, Y * 2 + 1, 'cnuse', { k: 'car', label: '車の中で、ひと休みする', r: 0 }); continue; }
    const ns = g === G.ns || g === G.zns, ew = g === G.ew || g === G.zew; if (!(ns || ew) || a !== 0 && a !== rw - 1) continue;
    const lo = a === 0, al = (ns ? Y : X) * 2, base = (ns ? X : Y) * 2, at = m => lo ? base + m : base + 2 - m, put = (m, e) => ns ? [at(m), al + e] : [al + e, at(m)], din = lo ? 1 : -1;
    if (((al % 12) + 12) % 12 === 6) { const [x, y] = put(1.35, 0), [hx, hy] = put(2, 0); if (w.spots.some(s => Math.abs(s.x - x) < .9 && Math.abs(s.y - y) < 3)) continue; B(x - .03, y - .03, x + .03, y + .03, 0, 1.9, { col: [70, 74, 78], solid: true }); B(Math.min(x, hx) - .02, Math.min(y, hy) - .02, Math.max(x, hx) + .02, Math.max(y, hy) + .02, 1.88, 1.92, { col: [70, 74, 78] }); B(hx - .12, hy - .12, hx + .12, hy + .12, 1.84, 1.88, { col: h < .45 ? [255, 206, 140] : [255, 246, 226], emit: 1.5, lamp: 1 }); }
    else if (g < 8 && h < .12) { const [x, y] = put(1.45, 1); if (!near(x, y)) tree(x, y, .8 + h * 2); }
    else if (g < 8 && !ura && h > .955) { const [x, y] = put(.24, 1); if (near(x, y)) continue; const col = [[206, 44, 38], [36, 92, 160], [236, 238, 238]][(h * 1000 | 0) % 3], f = ns ? [x + din * .2, y - .18, x + din * .215, y + .18] : [x - .18, y + din * .2, x + .18, y + din * .215]; B(x - .2, y - .2, x + .2, y + .2, 0, .74, { col, solid: true }); B(Math.min(f[0], f[2]), Math.min(f[1], f[3]), Math.max(f[0], f[2]), Math.max(f[1], f[3]), .3, .68, { tex: cnGoods((h * 1000 | 0) % 7), fit: true, emit: 1.1 }); K.use(x + (ns ? din * .3 : 0), y + (ns ? 0 : din * .3), 'cnuse', { k: 'vend', label: '自動販売機を見る', r: 0 }); }
    else if (g < 8 && h > .93) { const [x, y] = put(.4, 1), v = ns ? [.13, .6] : [.6, .13]; if (near(x, y)) continue; B(x - v[0], y - v[1], x + v[0], y + v[1], .15, .18, { tex: T.wood.near, col: [150, 108, 70], solid: true }); K.use(x, y, 'cnuse', { k: 'bench', label: '長椅子に座って、ひと休みする', r: 0 }); }
  }
  // 落とし物の財布：中央の交差点の歩道
  if (w.zone === 'top' && !L.wallet) { const x = CN.C - 15.4, y = CN.C - 4.6; B(x - .06, y - .045, x + .06, y + .045, 0, .025, { col: [120, 62, 34] }); K.use(x, y, 'cnuse', { k: 'wallet', label: '落とし物を拾う', r: 0 }); }
  L.still = K.boxes; w.stillUse = w.spotUse.concat(K.sprites); cnSprites(); cnJoin();
}
// 置物の一覧を作りなおす（マルチでは、ほかのプレイヤーの姿も入れなおす）
function cnSprites() { const w = expcity; w.sprites = w.stillUse.concat(cnL.men.map(m => m.spr)); if (MP.active) for (const q of MP.peers.values()) if (q.spriteWorld === w) w.sprites.push(q.sprite); }
// 動かない箱 ＋ 歩く人 ＋ 車
function cnJoin() { const L = cnL, w = expcity; w.boxes = w.spots0.concat(L.still || []); for (const m of L.men) for (const b of m.bs) w.boxes.push(b); for (const c of L.cars) for (const b of c.bs) w.boxes.push(b); }

// ================= 行きかう人と車 =================
const cnFree = (c, x, y) => { const i = cnI(c, x, y); return c.ht[i] <= .3 && c.ht[i] >= -.3; };
function cnMan(first) {
  const L = cnL, w = expcity, c = w.cn, G = CN_G; for (let q = 0; q < 70; q++) {
    const a = Math.random() * 6.28, r = first ? 3 + Math.random() * 18 : 17 + Math.random() * 7, x = cam.x + Math.cos(a) * r, y = cam.y + Math.sin(a) * r, i = cnI(c, x, y), g = c.gt[i], n = c.ac[i] & 15, rw = c.ac[i] >> 4, ns = g === G.ns, ew = g === G.ew; if (!(ns || ew) || n !== 0 && n !== rw - 1 || !cnFree(c, x, y)) continue;
    const m = .62 + Math.random() * .4, lane = v => Math.floor(v / 2) * 2 + (n ? 2 - m : m), p = cnWalkerMake(Math.random); p.ns = ns; p.x = ns ? lane(x) : x; p.y = ns ? y : lane(y); p.d = (ns ? 1 : 0) + (Math.random() < .5 ? 2 : 0); p.v = .42 + Math.random() * .26; p.ph = 0; p.go = 1; p.stop = 0; cnWalkerPose(p); L.men.push(p); if (L.still) { w.sprites.push(p.spr); for (const b of p.bs) w.boxes.push(b); } return;
  }
}
function cnMen(dt) {
  const L = cnL, w = expcity, c = w.cn, h = cnHour(), want = L.deck ? 0 : L.zone === 'ura' ? 9 : h > 1 && h < 5 ? 6 : 15; let ch = false;
  for (let k = L.men.length - 1; k >= 0; k--) {
    const p = L.men[k], dx = p.x - cam.x, dy = p.y - cam.y, d = Math.hypot(dx, dy); if (d > 27 && !p.busy) { L.men.splice(k, 1); ch = true; continue; } p.stop -= dt; p.go = p.busy || p.stop > 0 ? 0 : 1; const ux = [1, 0, -1, 0][p.d], uy = [0, 1, 0, -1][p.d];
    if (p.go) { if (d < .62 && dx * ux + dy * uy < 0) { p.stop = 1.4; continue; }   // ぶつかる前に、足を止めて待ってくれる
      const nx = p.x + ux * .5, ny = p.y + uy * .5; if (!cnFree(c, nx, ny)) p.d = (p.d + 2) & 3; else { p.x += ux * p.v * dt; p.y += uy * p.v * dt; p.ph += p.v * dt * 9; } }
    if (d < 27) cnWalkerPose(p);
  }
  if (ch) { cnSprites(); cnJoin(); } if (L.men.length < want && Math.random() < dt * 3) cnMan(false);
}
function cnCarsStep(dt) {
  const L = cnL, w = expcity, c = w.cn, G = CN_G; if (L.deck || L.zone !== 'top') return; let ch = false;
  if (L.cars.length < 6 && Math.random() < dt * 1.2) for (let q = 0; q < 10; q++) {
    const ns = Math.random() < .5, x = cam.x + (ns ? (Math.random() - .5) * 44 : (Math.random() < .5 ? -1 : 1) * 38), y = cam.y + (ns ? (Math.random() < .5 ? -1 : 1) * 38 : (Math.random() - .5) * 44), i = cnI(c, x, y), g = c.gt[i], rw = c.ac[i] >> 4; if (g !== (ns ? G.ns : G.ew)) continue;
    const mid = (Math.floor((ns ? x : y) / 2) - (c.ac[i] & 15) + rw / 2) * 2, sd = (ns ? y < cam.y : x < cam.x) ? 1 : -1, lane = mid + (ns ? sd : -sd) * (rw > 5 ? (Math.random() < .5 ? 1 : 2.9) : 1.05), K = l20Kit();   // 左側通行
    const bs = cnCarBoxes(K.BOX, 0, 0, ns ? 1 : 0, cnPick(CN_CAR), .92, false, sd); L.cars.push({ ns, d: sd, x: ns ? lane : x, y: ns ? y : lane, v: 0, V: 3.4 + Math.random() * 1.4, bs, b0: bs.map(b => [b.x0, b.x1, b.y0, b.y1]), wait: 0 }); ch = true; break;
  }
  for (let k = L.cars.length - 1; k >= 0; k--) {
    const a = L.cars[k], far = Math.hypot(a.x - cam.x, a.y - cam.y); if (far > 48 || !cnFree(c, a.x + (a.ns ? 0 : a.d), a.y + (a.ns ? a.d : 0))) { L.cars.splice(k, 1); ch = true; continue; }
    const ahead = (x, y, wd, len) => { const f = (a.ns ? y - a.y : x - a.x) * a.d, s = Math.abs(a.ns ? x - a.x : y - a.y); return f > .2 && f < len && s < wd; }, me = ahead(cam.x, cam.y, .95, 4.2); let stop = me; if (!stop) for (const m of L.men) if (ahead(m.x, m.y, .85, 3)) { stop = true; break; } if (!stop) for (const o of L.cars) if (o !== a && ahead(o.x, o.y, .8, 3.2)) { stop = true; break; }
    // 交差する道の車がいたら、番号の若いほうを先に通す
    if (!stop) for (let j = 0; j < k; j++) { const o = L.cars[j]; if (o.ns !== a.ns && ahead(o.x, o.y, 3, 5)) { stop = true; break; } }
    a.v += ((stop ? 0 : a.V) - a.v) * Math.min(1, dt * (stop ? 5 : 1.2)); if (stop && a.v < .1) a.v = 0; if (me && !a.v) { a.wait += dt; if (a.wait > 1.6) cnSay('carwait', '車が止まって、待ってくれている。運転席の人が、どうぞ、と手で合図した。', 4.5); }
    if (a.ns) a.y += a.d * a.v * dt; else a.x += a.d * a.v * dt; for (let i = 0; i < a.bs.length; i++) { const b = a.bs[i], q = a.b0[i]; b.x0 = a.x + q[0]; b.x1 = a.x + q[1]; b.y0 = a.y + q[2]; b.y1 = a.y + q[3]; }
  }
  if (ch) cnJoin();
}

// ================= 毎フレーム =================
function updateExpcity(dt) {
  const L = cnL, w = expcity; if (!L || !w) return; L.t += dt; cnTime(dt); if (w.city === 'cn' && state !== 'transition') { cnMen(dt); cnCarsStep(dt); } if (w.city === 'cn') cnStreet();
  if (w.cnk) { if (w.cnk.jets) for (const j of w.cnk.jets) j.z1 = .4 + (j.top - .38) * (.7 + .3 * Math.sin(L.t * 5 + j.ph)); const p = w.cnk.pal; if (p) p.bs.forEach((b, i) => { const q = Math.max(0, Math.sin(L.t * 2.4)) * .035; b.z0 = p.z[i][0] + q; b.z1 = p.z[i][1] + q; }); }
  cnSound(dt); if (state !== 'game') return; const moved = Math.hypot(cam.x - L.px, cam.y - L.py); L.px = cam.x; L.py = cam.y; L.walk += moved; moveMul = 1; cam.h += (w.eye - (L.seat ? .16 : 0) - cam.h) * (1 - Math.exp(-dt * 6));
  if (L.seat) { if (moved > dt * .3) { L.seat = null; } else L.rest += dt; } if (L.scope && (moved > dt * .3)) cnScope(false);
  // 亜階層 1：20 マスごとに同じ並び。端に来たら、気づかれないように 20 戻す
  if (L.zone === 'lab') { const s = (v => v < 12 ? 20 : v > 48 ? -20 : 0), a = s(cam.x), b = s(cam.y); if (a || b) { cam.x += a; cam.y += b; L.px = cam.x; L.py = cam.y; L.loop = (L.loop || 0) + 1; if (L.loop > 3) cnSay('loop', '……どこまで行っても、白い廊下が続いている。果ては、無いらしい。', 5); } }
  // ---- 気づくこと ----
  const h = cnHour(), out = L.zone === 'top' && !L.deck; if (L.deck && L.t > 12) cnSay('deck', '街は、遠くの山のふもとまで続いている。……その先は、山が無限に続いているという。', 5.5); if (L.deck && L.t > 30) cnSay('deck2', '昇降機で、地上へ下りられる。', 4);
  if (L.t > 48) cnSay('kind', '……さっきから、腹が立たない。だれかの役に立ちたいような、おかしな気分だ。', 5.5); if (L.t > 120) cnSay('heal', '足の痛みも、空腹も、いつの間にか消えている。体が、勝手に治っていくみたいだ。', 5.5); if (out && L.rain > .5) cnSay('rain', '細かい雨が降ってきた。……ここの雨は、これより強くならないそうだ。', 5); if (out && L.walk > 60) cnSay('quiet', 'ゴミひとつ、落ちていない。急いでいる人も、怒っている人も、いない。', 5);
  if (out && h > 5.6 && h < 7) cnSay('dawn', '空が、明るくなってきた。……ふつうの、朝だ。', 4.5); if (L.zone === 'ura' && L.walk > 8) cnSay('ura', '地面の下なのに、昼のように明るい。天井いっぱいに、人工の太陽が光っている。', 5.5); if (L.zone === 'lab' && L.walk > 8) cnSay('lab', '白い廊下が、まっすぐ続いている。どこかで、機械が静かに唸っている。', 5); if (L.zone === 'airport' && L.walk > 6) cnSay('air', '空港なのに、とても静かだ。……飛行機が、音もなく滑っていく。', 5); if (L.zone === 'mall' && L.walk > 14) cnSay('mall', 'どの店にも、人がいる。……バックルームにいることを、忘れそうになる。', 5);
  // ほうっておいても、バッテリーと体は元気になる
  L.heal -= dt; if (L.heal < 0) { L.heal = 60; if (typeof addBattery === 'function') addBattery(.08); }
  // 山のふもと：中心から 860 より外は、都心へのバスが来る所
  if (out && Math.hypot(cam.x - CN.C, cam.y - CN.C) > 860) { L.foot = true; cnSay('foot', '建物が、まばらになってきた。山が、すぐそこに見える。', 4.5); } if (out && Math.hypot(cam.x - CN.C, cam.y - CN.C) > 960) return cnMount();
  if (!L.busy) setPrompt(useLabel());
}
function cnMount() {
  const f = l20Has('Fantastic Ruins η'), r = l20Has('Level 695 η'), fan = f && (!r || Math.random() < .3); if (!f && !r) return cnGo('top', 'mall', 'いくつ越えても、次の山が見える。……通りかかったバスが、都心まで乗せてくれた。', 2, cnDoor);
  cnOut(fan ? 'Fantastic Ruins η' : 'Level 695 η', fan ? '山をいくつも越えた先に、見たことのない、幻想的な景色が広がっていた。' : '山へ分け入った。いくつ越えても、次の山が見える。', '気がつくと、ふもとの停留所にいた。通りかかったバスが、都心まで乗せてくれた。', 'expcity', ['top', 'mall']);
}
const cnStep = () => { const z = cnL.zone, m = Math.random, n = noiseHit; if (z === 'top' && !cnL.deck || z === 'ura') { n(.08, 'bandpass', 950 + m() * 400, .9, .11); n(.1, 'lowpass', 230, 1, .2); if (cnL.rain > .3) n(.1, 'highpass', 2600, .7, .05); } else if (z === 'lab') { n(.05, 'bandpass', 1900 + m() * 500, 1.6, .1); n(.08, 'lowpass', 300, 1, .14); } else { n(.06, 'bandpass', 1350 + m() * 400, 1.2, .1); n(.09, 'lowpass', 240, 1, .18); } };

// ---------- 音：街のざわめき・水・機械・雨 ----------
function cnAudio() {
  if (!actx || cnSnd) return; const loop = (type, freq, q) => { const s = actx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const f = actx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = actx.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(bus); s.start(0, Math.random()); return { f, g }; };
  cnSnd = { city: loop('lowpass', 190, .6), crowd: loop('bandpass', 520, .9), talk: loop('bandpass', 1150, 2), water: loop('bandpass', 1500, .7), rain: loop('highpass', 3200, .5), mach: loop('lowpass', 95, 3) };
  setInterval(() => { if (scene !== 'expcity') for (const k in cnSnd) cnSnd[k].g.gain.setTargetAtTime(0, actx.currentTime, .3); }, 400);
}
function cnSound(dt) {
  const L = cnL; if (!cnSnd) return cnAudio(); const z = L.deck ? 'deck' : L.zone, n = actx.currentTime, s = .7 + .3 * Math.sin(L.t * .9) * Math.sin(L.t * .37), g = (k, v) => cnSnd[k].g.gain.setTargetAtTime(v, n, .5), fx = z === 'mall' ? Math.max(0, 1 - Math.hypot(cam.x - 29.9, cam.y - 16.9) / 9) : z === 'top' ? Math.max(0, 1 - Math.abs(cam.y - expcity.cn.riv(cam.x)) / 26) : 0;
  g('city', { top: .3, deck: .13, ura: .16, airport: .05 }[z] || .06); g('crowd', ({ mall: .1, food: .075, civic: .07, top: .035, airport: .035, ura: .02 }[z] || 0) * s); g('talk', ({ mall: .035, food: .022, civic: .022, top: .008, airport: .01 }[z] || 0) * (1.4 - s)); g('water', fx * .12); g('rain', z === 'top' ? L.rain * .035 : 0); g('mach', z === 'lab' ? .2 : z === 'ura' ? .08 : 0);
  L.pa -= dt; if (L.pa < 0) { L.pa = 45 + Math.random() * 50; if ('mall food civic airport'.includes(z) && state === 'game') { [784, 988, 1175].forEach((f, i) => setTimeout(() => blip(f, .5, 'sine', .025), i * 210)); if (Math.random() < .5) cnNote({ mall: '館内放送「落とし物は、交番へ。困っている人がいたら、声をかけてあげてください」', food: '館内放送「本日も、お好きなだけお持ちください。お代はいりません」', civic: '館内放送「地下鉄は、Level 3645η 方面のみ動いています」', airport: '館内放送「本日も、静かな空の旅を」' }[z], 4.5); } }
}

// ================= 調べる =================
SPRITE_LABEL.cnspot = SPRITE_LABEL.cnuse = SPRITE_LABEL.cnlift = s => cnL && !cnL.busy && s.label ? '[E] ' + (s.k === 'car' && cnL.rain > .4 && cnL.zone === 'top' ? '車の中で、雨宿りをする' : s.label) : '';
SPRITE_LABEL.cnbus = () => cnL && !cnL.busy ? '[E] バスに乗る' : ''; SPRITE_LABEL.cnseat = () => cnL && !cnL.seat ? '[E] 座って、夜景を眺める' : '';
SPRITE_LABEL.cnscope = () => cnL && cnL.scope ? '[E] 望遠鏡から目を離す' : '[E] 望遠鏡をのぞく'; SPRITE_USE.cnscope = () => cnScope(!cnL.scope);
function cnScope(on) { cnL.scope = on; cam.tzoom = on ? 3.4 : 1; cam.zoom = cam.tzoom; cnDoor(); if (on) cnNote(cnPick(['ビルの窓の奥で、だれかが手を振っている。……こちらに気づいているみたいだ。', '高架の道を、車の灯りがゆっくり流れていく。渋滞しているのに、だれもクラクションを鳴らさない。', '遠くの屋上で、大勢が食卓を囲んでいる。', '山の手前まで、灯りが続いている。その向こうは、真っ暗だ。']), 5); }
SPRITE_USE.cnseat = () => { if (cnL.scope) { cnL.scope = false; cam.zoom = cam.tzoom = 1; } cnL.seat = { x: cam.x, y: cam.y }; rustle(); cnNote(cnPick(['長椅子に腰を下ろした。街の灯りが、またたいている。', 'ここなら、何時間でもいられそうだ。']), 4.5); };
SPRITE_USE.cnlift = SPRITE_USE.cnspot = s => { if (cnL.busy) return; if (s.use === 'cnlift') return cnLiftGo(); CN_SPOT[s.k](s); };
SPRITE_USE.cnuse = s => { if (!cnL.busy) CN_DO[s.k](s); };
// 会話を始めて、終わったら閉じる
async function cnTalk(f) { if (cnL.busy || TALK.on) return; talkOpen(); await f(); if (TALK.on) talkClose(); }
async function cnLiftGo() {
  const L = cnL, here = L.deck ? 'deck' : L.zone, all = [['deck', 'deck'], ['top', 'mall'], ['mall', 'lift'], ['food', 'lift'], ['civic', 'lift'], ['ura', 'uralift'], ['lab', 'lift'], ['airport', 'lift'], ['doc', '']].filter(a => a[0] !== here); let go = null;
  await cnTalk(async () => { cnBell(); const i = await ask([...all.map(a => a[0] === 'doc' ? '亜階層 2（文書館）' : CN_PLACE[a[0]]), 'やめる'], '昇降機', 'どこへ行く？'); if (i >= all.length) return; if (all[i][0] === 'doc') { await say('昇降機', '申しわけありません。亜階層 2 へは、街の管理をしている方だけが入れます。'); await say('昇降機', '書類は、街のどの端末からでも、だれでも読めますよ。隠しているわけではないのです。'); return; } go = all[i]; });
  if (!go || !cnOn(L)) return; cnGo(go[0] === 'deck' ? 'top' : go[0], go[1], { deck: '耳が、少しつまった。……扉が開くと、街の灯りが広がっていた。', ura: '長いあいだ、下り続けた。扉が開くと、昼のように明るい。', lab: '扉が開くと、真っ白な廊下だった。', airport: '横へ動いていた気がする。……扉が開くと、広い空港だった。' }[go[0]], 2, cnBell);
}
SPRITE_USE.cnbus = async () => {
  const L = cnL, r = CN.C + 5, A = [['都心をひと回り', 'top', 'mall'], ['川沿い', 'top', 'river'], ['空港', 'airport', 'bus'], ['山のふもと', '', '']]; let go = null; await cnTalk(async () => { const i = await ask([...A.map(a => a[0]), 'やめる'], '運転手', 'どちらまで？　お代は、いりませんよ。'); go = A[i]; }); if (!go || !cnOn(L)) return;
  if (!go[1]) { L.W.top.spawns.foot = { x: r, y: CN.C + 930, a: Math.PI / 2 }; if (!cnFree(L.W.top.cn, r, CN.C + 930)) L.W.top.spawns.foot.y = CN.C + 922; return cnGo('top', 'foot', '終点の停留所で降りた。道の先に、山が見える。……このまま進めば、街の外だ。', 2.4, cnDoor); } cnGo(go[1], go[2], { river: '川のそばで降りた。水の流れる音がする。', bus: '空港に着いた。……とても、静かだ。' }[go[2]] || 'ひと回りして、中央の交差点へ戻ってきた。', 2, cnDoor);
};
const cnGift = (k, n = 1) => { if (k === 'w') l110s.bagW += n; else l110s.bagF += n; l110Save(); return cnBag(); }, cnOnce = (k, f, no) => { if (cnL.got[k] > cnL.t) return cnNote(no); cnL.got[k] = cnL.t + 90; f(); };
const cnRest = (text, sec = 2) => { const L = cnL; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); rustle(); fadeTo(1, .8); setTimeout(() => { if (!cnOn(L)) return; if (!MP.active) L.clock = (L.clock + CN_DAY / 24 * sec) % CN_DAY; if (typeof addBattery === 'function') addBattery(.3); L.busy = false; state = 'game'; fadeTo(0, 1.2); cnNote(text, 5); }, 1500); };
const cnCar = () => { if (l20Has('Level 545 η') && Math.random() < .2) return cnOut('Level 545 η', '窓を伝う雨を眺めているうちに、うとうとした。……目を開けると、知らない道だった。', '目を覚ますと、元の車の中だった。持ち主が、毛布をかけてくれていた。'); cnRest(cnL.rain > .4 ? 'ガラスを叩く雨の音を聞いていた。……車のドアには「ご自由にお使いください」と書いてある。' : '座席にもたれて、少し目を閉じた。……車のドアには「ご自由にお使いください」と書いてある。', 1); };
const CN_SPOT = {
  mall: () => cnGo('mall', 'up', '階段を下りると、明るい商店街だった。'), deck: () => cnGo('top', 'deck', '昇降機が、どんどん上っていく。……扉が開くと、街の灯りが広がっていた。', 2, cnBell), net: () => cnNet(), metro: () => cnGo('civic', 'metro', '階段を下りると、地下鉄のホームだった。'), civic: () => cnGo('civic', 'lift', '昇降機で、地下街の第三層へ下りた。', 1, cnBell),
  mansion: () => { cnDoor(); if (l20Has('Level 375 η') && Math.random() < .25) return cnOut('Level 375 η', '階段を上っても上っても、同じ階の表札が並んでいる。', '「迷いやすいでしょう」と、管理人さんが玄関まで送ってくれた。'); cnNote(cnPick(['管理人さんが、顔を上げて会釈した。郵便受けの名札は、全部うまっている。', '廊下に、夕飯の匂いがする。どこかの部屋から、笑い声が聞こえた。', '掲示板に「空き部屋あります。家賃はいりません」と書いてある。']), 5); },
  tokyo: () => cnOut('Level 386 η', '見慣れた名前の看板だ。階段を下りると、だれもいない改札が、いつまでも続いていた。', '来た階段を、駆け上がった。……振り返ると、入口の灯りは、もう消えていた。'), sushi: () => cnOut('Level 696 η', 'のれんをくぐった先の廊下が、やけに長い。……酢の匂いが、濃くなっていく。', '「お客さん、そっちは違いますよ」。職人さんが、表まで連れ戻してくれた。'),
  cafe: () => cnOnce('cafe', () => { cnDoor(); cnRest('「冷えたでしょう」と、温かいコーヒーを出してくれた。……お代は、受け取ってもらえなかった。', 1); }, '主人が、奥からもう一度手を振ってくれた。'), shop: () => cnOnce('shop', () => { cnDoor(); cnGift('w'); cnNote('「持っていきなさい」と、水とパンを袋に入れてくれた。' + cnGift('f'), 5); }, '「また足りなくなったら、いつでもおいで」'),
  bath: () => cnOnce('bath', () => cnRest('広い湯船に、肩までつかった。……富士山の絵の横に、見たことのない山が、どこまでも続いて描かれている。', 1), 'さっき入ったばかりだ。まだ、体が温かい。'), koban: () => cnKoban(),
  uralift: () => cnLiftGo(), urahosp: () => cnGo('civic', 'hosp', '診療所の奥は、第三層の病院とつながっていた。', 1, cnDoor), urafood: () => cnOnce('uf', () => { cnDoor(); cnNote('白い機械から、できたてのパンが、次々に出てくる。「味見してください」と、ひとつもらった。' + cnGift('f'), 5.5); }, '機械は、静かに動き続けている。街の全員が食べても、余るそうだ。'), urahome: () => { cnDoor(); cnNote('集会所では、将棋と編み物の会が開かれている。「何かあったときは、50 万人がここで暮らせるんですよ」', 5.5); },
};
const CN_DO = {
  window: s => { rustle(); cnNote(s.t + '。' + cnPick(['「ゆっくり見ていってね」と、中から声がした。', 'どの品にも、値札が無い。「ほしい人に、あげているんです」', '店の人が、ほかの客と楽しそうに話している。']), 4.5); }, up: () => cnGo('top', 'mall', '階段を上ると、中央の交差点だった。'), lift: () => cnLiftGo(), hatch: () => { cnNote('はしごが、暗い穴の上へ続いている。……ずっと上に、青い光が小さく見える。ここからは、上れそうにない。', 5.5); },
  l11: () => { const L = cnL; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); cnSteps(); toast('通路を進むほど、人の声が遠くなっていく。', 3); fadeTo(1, 1.4); setTimeout(() => { if (cnOn(L)) { moveMul = 1; enterLevel11('expcity'); } }, 1900); },
  food: () => cnGo('food', 'mall', '階段を下りると、食べ物の匂いがした。'), mall: () => cnGo('mall', 'food', ''), civic: () => cnGo('civic', 'food', '第三層。子どもの声が、響いている。'), food2: () => cnGo('food', 'civic', ''), warp: s => cnGo('food', s.to, '', .3), fountain: () => { noiseHit(.5, 'bandpass', 1600, .8, .14); cnNote('冷たくて、気持ちいい。底に、硬貨がたくさん沈んでいる。', 4); },
  bench: () => { cnL.seat = { x: cam.x, y: cam.y }; rustle(); cnNote(cnPick(['腰を下ろした。通りかかった人が、会釈していった。', '座っていると、足の疲れが、すっと抜けていく。']), 4); }, coffee: () => cnRest('コーヒーの香りの中で、ぼんやりした。……こんなに落ち着いたのは、いつぶりだろう。', 1), bento: () => cnOnce('bento', () => { rustle(); cnNote('できたての弁当を、手渡してくれた。' + cnGift('f'), 4.5); }, '「さっきのは、もう食べた？　よくかんでね」'), taste: s => cnOnce('t' + s.f, () => { gulp(); cnNote(['いちごをひと粒もらった。甘い。……ちゃんと、いちごの味がする。', '焼きたてのソーセージだ。「もう一本いかが？」', '見たことのない色のあめ玉。口に入れると、なつかしい味がした。'][s.f], 5); }, '「ほかのお客さんにも、残しておいてあげてくださいね」'),
  vend: () => cnOnce('vend' + (cam.x | 0) + (cam.y | 0), () => { noiseHit(.12, 'lowpass', 300, 1, .3, .1); cnNote('硬貨を入れる所が無い。ボタンを押すと、アーモンドウォーターが出てきた。' + cnGift('w'), 5); }, 'まだ飲みきっていない。次の人のために、残しておこう。'), wallet: () => { cnL.wallet = 1; rustle(); cnStreet(true); cnNote('だれかの財布だ。……中を見る気には、まったくならない。交番へ届けよう。', 5); },
  balls: () => { rustle(); cnNote('色とりどりのボールに、手が沈む。……子どもが、ひとつ投げてよこした。', 4.5); }, chart: () => cnNote('この街の人口は、いちばん多いときで 100 万人を超えた。……人が増えると、街のほうが勝手に広がるらしい。', 5.5), bed: () => cnRest('清潔なシーツだ。……起きると、体が軽い。すり傷まで、消えている。', 2), car: () => cnCar(), route: () => cnNote('動いているのは「Level 3645η」だけ。ほかの行き先には「運休中」の札がかかっている。', 5), train: () => cnTrain(), wc: () => { noiseHit(.8, 'bandpass', 900, .8, .1); cnNote('だれが掃除しているのか、ぴかぴかだ。水も、きれいに流れる。', 4); },
  collider: () => { noiseHit(1.2, 'lowpass', 120, 4, .2); cnNote('ガラスの向こうで、巨大な輪が、地平線まで伸びている。ときどき、中を光が走る。', 5); }, reactor: () => cnNote('青い光が、水の底でゆれている。……街の電気は、ここから来ているらしい。', 5), bus: () => cnGo('top', 'mall', 'バスは、中央の交差点に着いた。', 2, cnDoor), planes: () => cnNote('飛行機が 1 機、音もなく浮かび上がった。……窓ガラスさえ、震えない。', 5), flights: () => cnFlight(), net: () => cnNet(),
};
async function cnTrain() {
  const L = cnL; let go = null; await cnTalk(async () => { const on = CN_LINES.filter(l20Key), i = await ask([...on.map(n => n.replace(' η', 'η') + ' 方面'), 'やめる'], '駅員の声', 'まもなく発車します。お乗りになりますか？'); go = on[i]; }); if (!go || !cnOn(L)) return; cnBell(); cnOut(go, '扉が閉まった。電車は、静かに走り出す。……窓の外の灯りが、だんだん少なくなっていく。', '', 'train');
}
async function cnFlight() { const L = cnL, A = world.cnk.fl; let go = null; await cnTalk(async () => { const on = A.filter(l20Key); if (!on.length) return say('案内板', '本日の出発便は、すべて欠航です。再開の見込みは、係員にお尋ねください。', ''); const i = await ask([...on, 'やめる'], '案内板', '搭乗中の便があります。'); go = on[i]; }); if (go && cnOn(L)) cnOut(go, '飛行機は、音もなく浮かび上がった。', ''); }
const CN_KOBAN = '交番のおまわりさん';
function cnKoban() {
  const L = cnL; cnDoor(); cnTalk(async () => {
    if (L.wallet === 1) { L.wallet = 2; L.kind++; await say(CN_KOBAN, 'おや、落とし物ですか。……ああ、さっき探しに来た方のだ。すぐに知らせます。'); await say(CN_KOBAN, 'この街ではね、落とし物は、必ず戻ってくるんです。届けてくれて、ありがとう。'); cnGift('w'); await say('', '飲み物と、お菓子をもらった。' + cnGift('f'), ''); return; }
    const i = await ask(['この街のこと', '道を教えて', '帰る'], CN_KOBAN, L.wallet ? 'やあ、さっきはありがとう。何かお困りですか？' : 'こんばんは。何かお困りですか？'); if (i === 0) { await say(CN_KOBAN, 'ここは「拡張都市 η」。いちばん多いときで、100 万人以上が暮らしていました。'); await say(CN_KOBAN, '事件ですか？　……私がここに来てから、一度もありませんねえ。ここに来ると、だれでも優しくなってしまうんです。'); await say(CN_KOBAN, '私は、迷子の相手と、道案内が仕事です。'); } if (i === 1) { await say(CN_KOBAN, 'すぐ前の交差点に、地下街・地下鉄・展望台・市役所の入口があります。'); await say(CN_KOBAN, '地下街をずっと東へ行くと、Level 11 の地下街へ抜けます。地下鉄なら、Level 3645η まで行けますよ。'); await say(CN_KOBAN, '空港や山のほうへは、向かいの停留所からバスが出ています。'); }
  });
}

// ================= 文書の端末 =================
const CN_DOCS = [
  ['この街について', [`<h2>拡張都市 η　くらしの手引き</h2><p>ようこそ。ここは、人と、友好的な住人が、いっしょに暮らす街です。</p><p>・広さは半径およそ 30 km。見つかったころは 18 km でした。人が増えると、街のほうが勝手に広がります。</p><p>・気温は 8〜26℃。地震も台風もありません。雨は、弱い雨だけです。</p>`, `<h2>体のこと</h2><p>この街にいるあいだ、年をとるのは、とてもゆっくりになります。けがや病気も、自然に治っていきます。</p><p>それでも、痛いときは病院へ。第三層に、いつでも開いている病院があります。</p>`, `<h2>気持ちのこと</h2><p>ここに来た人は、もとの性格にかかわらず、とても優しくなります。理由は、分かっていません。</p><p>悪いことではないと、私たちは考えています。……そう考えていること自体が、街のせいかもしれませんが。</p>`]],
  ['地下の案内図', [`<h2>地下街</h2><p><b>第一層</b>　商店街と広場。東の端は Level 11 の地下街に続いています。</p><p><b>第二層</b>　三階に分かれた食料品売り場。The Frontrooms の食べ物が、ほとんどそろいます。</p><p><b>第三層</b>　遊び場・市役所・病院・駐車場・地下鉄。</p>`, `<h2>その下</h2><p><b>裏都市</b>　人工の太陽が照らす、もうひとつの街。50 万人が避難できる住まいと、食品を作る工場があります。</p><p><b>亜階層 1</b>　厚さ 500 m の、果てのない研究施設。</p><p><b>亜階層 2</b>　文書館。直接入れるのは管理者だけですが、書類は、この端末ですべて読めます。</p>`]],
  ['ほかの階層への行き方', [`<h2>街の外へ</h2><p><b>Level 11</b>　地下街 第一層の、東の通路の奥。歩いて行けます。</p><p><b>Level 3645η</b>　第三層の地下鉄、1 番線。</p><p>空港の便と、地下鉄のほかの路線は、運休しています。</p>`, `<h2>ご注意</h2><p>・「東京メトロ」「都営地下鉄」と書かれた入口は、この街の地下鉄ではありません。</p><p>・「鮨」の標識の先へは、進まないほうがよいでしょう。</p><p>・山を越えようとしないでください。山は、終わりません。</p>`]],
  ['最初からあった文書', [`<h2>（題名なし）</h2><p>この文書は、だれが来るよりも前から、文書館の棚にあった。紙は新しく、日付は無い。</p><p>「灯りをひとつ点けておく。だれかが来たとき、街があると分かるように。」</p>`, `<h2>（つづき）</h2><p>「ふたつめの灯りは、ひとつめの灯りがさびしくないように点けた。みっつめからは、数えていない。」</p><p>「来た人には、優しくすること。街は、それを見て覚える。」</p>`]],
  ['小説「帰り道の無い町」', [`<h2>帰り道の無い町</h2><p>男は、町を出ようとして、道を尋ねた。</p><p>「駅ならこの先ですよ。でも、もうすぐ夕飯の時間だ。食べていきませんか」</p><p>次の日も、男は道を尋ねた。その次の日も。町の人は毎日、駅への道を、正しく教えてくれた。</p>`, `<h2>（最後の頁）</h2><p>十年たって、若い旅人が、男に道を尋ねた。</p><p>男は、駅への道を正しく教えてから、言った。</p><p>「でも、もうすぐ夕飯の時間だ。食べていきませんか」</p>`]],
];
async function cnNet() { const L = cnL; let k = -1; await cnTalk(async () => { blip(880, .06, 'square', .03); k = await ask([...CN_DOCS.map(d => d[0]), '閉じる'], '文書閲覧', '読みたい文書を選んでください。'); }); if (CN_DOCS[k] && cnOn(L)) openReader(CN_DOCS[k][1]); }

// ================= 住人と話す =================
SPRITE_LABEL.cntalk = s => cnL && !cnL.busy && !s.gone ? s.role === 'pal' ? '[E] 白い住人にふれる' : '[E] 話しかける' : '';
SPRITE_USE.cntalk = s => { if (cnL.busy || s.gone) return; const L = cnL, p = L.men.find(m => m.spr === s); if (s.role === 'pal') { blip(620 + Math.random() * 200, .12, 'sine', .05); return cnNote(cnPick(['ふかふかしている。……目を細めて、手に頭を押しつけてきた。', '小さく鳴いて、足もとをひと回りした。この街の、住人のひとりだ。', '首に「市民証」が下がっている。']), 4.5); } if (p) p.busy = true; cnTalk(async () => { await cnTell(s); }).finally(() => { if (p) p.busy = false; }); setTimeout(() => { if (p) p.busy = false; }, 30000); };
const CN_LINE = {
  street: ['こんばんは。……見ない顔だね。ようこそ、この街へ。', 'お腹、すいてない？　地下街の二層に行けば、何でもあるよ。', '急いでないなら、展望台に上ってごらん。きれいだよ。', '傘、いる？　……ああ、ここの雨は弱いから、平気か。', '来たばかりのころは、私も帰り道を探してたよ。今は……もう、いいかな。', '重い物があったら言ってね。手伝うから。', '川の水は、そのまま飲めるんだ。透き通ってるでしょう。'],
  shopper: ['お先にどうぞ。……いえいえ、あなたから。', '買い物っていっても、お金はいらないんだけどね。雰囲気よ、雰囲気。', '前はね、すごく怒りっぽかったんだ。ここに来てから、怒り方を忘れちゃった。', '今日の晩ごはん、何がいいと思う？'], old: ['わしは、もう 40 年ここにおる。……見えんじゃろう？　年をとらんのじゃ。', '昔はもっと小さな街だった。人が増えるたび、朝起きると、通りが一本増えておった。'], worker: ['夜勤明けです。この街の仕事は、楽しいですよ。', '新しいビルは、だれも建てていないんです。気づくと、できている。'], guest: ['ここのコーヒー、おいしいですよ。……相席、どうぞ。'], patient: ['友達が転んでね。でも、診てもらう前に、もう治っちゃった。'], travel: ['3 日待ってるけど、飛行機は飛ばないね。……まあ、急ぐ旅でもないし。', '荷物を見ててくれるって？　ありがとう。でもここなら、置いていっても平気だよ。'], kid: ['ねえねえ、いっしょにあそぼ！', 'すべりだい、いちばん上までのぼれるよ！'],
  flower: ['一輪、どうぞ。……枯れないんですよ、ここの花。'], books: ['元の世界の本も、ここにしか無い本もある。端末は、奥だよ。'], clerk: ['お好きなだけ、どうぞ。The Frontrooms の食べ物なら、たいていそろいますよ。'], nursery: ['子どもたちは、ここがバックルームだって、知らない子もいるんです。'], office: ['こちらで暮らしたい方は、お名前だけ書いていただければ。……部屋は、書いているあいだに増えますので。'], advice: ['悩みごとですか？　……最近、だれも来なくて。少し、お話ししていきませんか。'], sci: ['ここは厚さが 500 m。広さは……測るのを、やめました。', '加速器は、私たちが作った物ではありません。最初から、動いていました。'], sci2: ['けがは無い？　……そう、よかった。この街では、私の出番が少なくて。'], sci3: ['この廊下を、ずっと掃除しているんです。終わりは無いけど、嫌いじゃないですよ。'], air: ['申しわけありません、本日は全便欠航です。……行き先が、まだ見つからないもので。'], station: ['動いているのは、1 番線の Level 3645η 方面だけです。静かな、いい所ですよ。'],
};
async function cnTell(s) {
  const L = cnL, r = s.role, me = s.who || (r === 'child' ? '子ども' : r === 'old' ? '老人' : '街の人');
  if (r === 'lost' || s.who === '迷子の子ども') { if (L.lost) return; await say(me, '……おかあさんと、はぐれちゃった。'); const i = await ask(['いっしょに探そう', '案内所を教える'], me, 'おかあさん、あそびばで待ってるって、いってた……。'); if (i === 1) { await say(me, 'ひとりじゃ、こわい……。'); return; } L.lost = 1; await say(me, 'ほんと？　……手、つないでいい？'); talkClose(); cnGo('civic', 'food', '小さな手を引いて、第三層まで下りてきた。遊び場は、すぐそこだ。', 1.4); return; }
  if (r === 'guide') { await say(me, L.lost > 1 ? '迷子の子を、送ってくださったそうですね。ありがとうございます！' : 'いらっしゃいませ。広場の北に昇降機、南に食料品売り場への階段がございます。東の通路は、Level 11 へ続いています。'); if (!L.lost) await say(me, 'あの……噴水のそばの子、迷子みたいなんです。声をかけてあげてくれませんか。'); return; }
  if (r === 'cafe') { await say(me, 'いらっしゃい。空いている席へ、どうぞ。'); return; } if (r === 'deli') { await say(me, 'お腹すいてる顔だねえ。ほら、好きなの持っていきな。'); return; }
  if (r === 'permit') { await say(me, '文書館の見学ですか？　直接入れるのは、街の管理をしている方だけなんです。'); await say(me, 'でも、中の書類は、そこの端末で全部読めますよ。小説も、漫画も。'); return; }
  if (r === 'doctor') { await say(me, 'どこか、痛みますか？　……ふむ。傷が、もうふさがっていますね。'); await say(me, 'この街にいるあいだは、体が健康なほうへ、勝手に戻るんです。私の仕事は、話を聞くことくらいですよ。'); return; }
  if (r === 'mother') { await say(me, L.kind ? '本当に、ありがとうございました。' : 'ありがとうございます。'); return; }
  if (r === 'tour') { await say(me, '遊覧飛行です。街の上を、ぐるっと回りますよ。音がしないので、鳥と間違えられます。'); const i = await ask(['乗る', 'やめる'], me, l20Has('Level 3666 η') ? '……高く上がりすぎると、別の所へ出てしまうので、2000 m までにしています。たぶん。' : '……2000 m まで上がります。街が、地図みたいに見えますよ。'); if (i) return; talkClose(); if (!l20Has('Level 3666 η')) return cnRest('街の上を、ぐるりと一周した。灯りの帯が、川に沿って、どこまでも続いていた。', 1); cnOut('Level 3666 η', '街が、地図のように小さくなっていく。高度計が 2000 m を越えたとき、雲の色が変わった。', '「おっと、上がりすぎました」。機体は、静かに滑走路へ戻ってきた。'); return; }
  const a = CN_LINE[s.who === '遊んでいる子ども' ? 'kid' : r === 'child' ? 'kid' : r] || CN_LINE.street, h = cnHour(), day = h > 6 && h < 17.5; s.said = s.said === undefined || !s.n0 ? (s.n0 = 1, Math.random() * a.length | 0) : (s.said + 1) % a.length; await say(me, a[s.said].replace('こんばんは', day ? 'こんにちは' : 'こんばんは'));
}
// 第三層：いっしょに来た迷子を、遊び場で待つ母親に会わせる
function cnCivic(w) {
  const L = cnL; if (L.lost !== 1 || w.lost0) return; w.lost0 = true; L.lost = 2; const m = L.W.mall && L.W.mall.cnk.lost; if (m) { for (const b of m.bs) { b.hidden = true; b.solid = false; } m.u.gone = true; m.u.r = 0; }
  const K = l20Kit(), R = Math.random, [x, y] = w.cnk.lostAt, a = cnPerson(K, x, y, 1, 'mother', R, { who: '迷子の母親', shirt: [170, 90, 110] }), b = cnPerson(K, x + .42, y, 1, 'kid', R, { child: true, shirt: [230, 150, 70], who: '迷子だった子' }); w.boxes.push(...K.boxes); w.sprites.push(...K.sprites);
}
