// ---------- Level 20η（二月駅 / The Metro η） ----------
// ・山あいの、小さな無人駅。いつも昼間。電車が短い間隔で来る。運賃は無料。敵は出ない（駅舎の外の道だけが、長くいてはいけない場所）
// ・電車は、行き先の階層がゲームに実装されている種別だけが来て、実装されている駅にだけ停まる（level20ntable.js の l20Live）
//   扉が開いたら歩いて乗り込む。走り出すと別の世界（buildL20Run）へ移り、停車駅のホームに降りると、その階層に着く
//   終点まで降りなければ、折り返して二月駅に戻ってくる
// ・"Melancholic" の電車は Level 53η へ
// ・出口：駅舎の外 → Level 6η・17η・69η・29・The Void ／ 眠る → 低確率で Level 20.2η ／ 「優等列車」の看板 → Level 20.01η ／ 地下ホームの入口 → Level 20.1η
//   行き先の階層がまだ無い出口は出ない（l20Has）。作られたら、自動で現れてつながる
// ・入口：Level 0・1・2・4・9・11 と Level 53η
let level20n = null, l20n = null;
const L20_LIGHT = 1, L20_V = 13;                          // 明るさ / 走る速さ（マス/秒）
const l20Hm = m => { m = ((m % 1440) + 1440) % 1440; return p2(Math.floor(m / 60)) + ':' + p2(Math.floor(m) % 60); };
const l20Name = s => s.replace(/\s+η/, 'η').replace(/^Level /, 'LEVEL ');

function enterLevel20n(how) {
  level20n = buildLevel20n(levelSeed()); level20n.seed = lastSeed;
  world = level20n; scene = 'level20n'; fxFilter = '';
  setLevelName('LEVEL 20η'); saveProgress('level20n');
  const w = level20n, h = [8, 9, 10, 11, 12, 13, 14, 15][(Math.random() * 8) | 0];
  l20n = { how, min: h * 60 + Math.random() * 40, q: [], tr: null, ph: 'none', t: 0, ride: null, busy: false, msg: {}, outT: 0, odd: 6, chime: 0, rumble: 0, sh: null, drinks: 0, naps: 0, boardK: '', clockK: -1, last: null, trip: 0, windT: 3 };
  w.blockFn = l20Block; w.boxes = w.base;
  const at = { l2: 'plat', l53: 'plat', l64: 'plat', l9: 'cross', l11: 'front', under: 'under' }[how] || 'hall';
  placePlayer(w.at[at]); cam.pitch = 0; cam.h = w.eye + (l20Stand(cam.x, cam.y) || 0);
  l20Fill(l20n.min + 14);
  l20Boards(); lightLevel = L20_LIGHT;
  if (humGain) humGain.gain.setTargetAtTime(.02, actx.currentTime, .5);
  state = 'transition'; doGlitch(.3); fadeTo(0, 2.2);
  setTimeout(() => { if (scene === 'level20n' && state === 'transition' && !l20n.busy) state = 'game'; }, 1000);
  const msg = { l64: '目を覚ますと、明るい駅のホームのベンチだった。日が当たって、暖かい。……光る柱の並ぶ通路は、夢だったのだろうか。', under: '長い階段を上りきると、昼の光がまぶしい。……二月駅の、地上のホームだ。', rewind: '……テープはここから続いている。人のいない、小さな駅だ。', l2: 'エレベーターの扉が開くと、明るい駅のホームだった。山の緑がまぶしい。……振り返ると、扉はもう無い。', l53: '最後まで、耐えきった。扉の外は、日の当たる、静かなホームだった。',
    l9: '線路をたどって歩くうちに、住宅街は見えなくなった。……小さな駅に着いた。', l11: '街並みが途切れ、いつの間にか山の中にいた。目の前に、古びた小さな駅舎がある。', l0: '階段を下りたはずなのに、着いたのは地上の、小さな駅の中だった。' }[how] || '扉の先は、人のいない小さな駅だった。改札も、駅員の姿も無い。';
  setTimeout(() => { if (scene === 'level20n' && !l20n.ride) toast(msg, 5.5); }, 1800);
  setTimeout(() => { if (scene === 'level20n' && !l20n.ride) toast('「二月駅」。……二月のはずなのに、山は夏のように青い。発車標によると、電車はちゃんと来るらしい。', 5.5); }, 9000);
}
// 山鳥の声
function l20Bird() { const f = 2300 + Math.random() * 900, n = 2 + (Math.random() * 3 | 0); for (let k = 0; k < n; k++) setTimeout(() => { if (scene === 'level20n') { blip(f, .07, 'sine', .012); setTimeout(() => blip(f * 1.24, .1, 'sine', .01), 70); } }, k * 230); }
const l20Here = () => scene === 'level20n' || (scene === 'level201n' && !!(l21n && l21n.riding));   // 地下ホームから乗った電車も、走行中はここの仕組みで動かす
const l20On = L => l20Here() && l20n === L;
// 走行中の世界（地上・地下で共用）
let l20RunW = null; const l20Run = () => l20RunW || (l20RunW = buildL20Run(level20n ? level20n.seed : 2001));

// ================= 運行の予定 =================
// いま来る列車の種別（時間帯と、停車できる駅があるかどうか）
const l20Kinds = min => Object.keys(L20N_KINDS).filter(k => l20Runs(k, min) && l20Live(k).length);
function l20Pick(min, prev) {
  let ks = l20Kinds(min); if (ks.length > 1) ks = ks.filter(k => k !== prev);
  const ws = ks.map(k => k === 'mel' ? .55 : 1); let r = Math.random() * ws.reduce((a, b) => a + b, 0);
  for (let i = 0; i < ks.length; i++) if ((r -= ws[i]) <= 0) return ks[i];
  return ks[0];
}
function l20Entry(kind, at) {
  const K = L20N_KINDS[kind], stops = l20Live(kind);
  return { kind, at, stops, track: K.track, dest: kind === 'mel' ? '―' : K.vvvf ? '循環' : l20Name(stops[stops.length - 1]) };
}
function l20Fill(from) {
  const q = l20n.q;
  while (q.length < 3) { const p = q[q.length - 1], at = p ? p.at + 50 + Math.random() * 8 : from, k = l20Pick(at, p ? p.kind : l20n.last); if (!k) break; q.push(l20Entry(k, at)); }
}
function l20Boards(force) {
  const L = l20n, w = level20n, note = L.ph === 'warn' || L.ph === 'in' ? 'まもなく電車がまいります' : L.ph === 'stop' ? '停車中' : '運賃は無料です', key = note + L.q.map(e => e.kind + (e.at | 0)).join();
  if (force || key !== L.boardK) { L.boardK = key; const t = l20BoardTex(L.q.slice(0, 2).map(e => [l20Hm(e.at), L20N_KINDS[e.kind].name, e.dest, e.track + 1]), note); for (const b of w.boards) b.tex = t; }
  const c = (L.min / 5) | 0; if (c !== L.clockK) { L.clockK = c; const t = l20ClockTex(L.min % 720); for (const b of w.clocks) b.tex = t; }
}

// ================= 立てる場所 =================
// その点の床の高さ。立てなければ null
function l20Stand(x, y) {
  const L = l20n, tr = L.tr, S = L20N;
  if (tr) { const h = l20TrainH(tr, x, y); if (h !== null) return h; }
  if (L.ride && L.ride.away) { const s = L.ride.stop; return s && L.ph === 'stop' && x > s.x0 && x < s.x1 && y > s.y0 + (L.tr.side < 0 ? .08 : -.01) && y < s.y1 + (L.tr.side < 0 ? .01 : -.08) ? S.H : null; }
  if (y >= S.AY0 && y <= S.AY1 && x >= S.X0 && x <= S.X1) { if (x > 70 && x < 73 && y > 30.6 && y < 31.8) return Math.max(0, S.H - Math.ceil((73 - x) / .5) * .1); return S.H; }
  if (y >= S.BY0 && y <= S.BY1 && x >= S.X0 && x <= S.X1) return S.H;
  if (x > S.X1 && x < 114 && y > 38.4 && y < 40.3) return S.H;
  if (x >= 63.8 && x < S.X0 && ((y > 31.6 && y < 34.2) || (y > 37.8 && y < 40.4))) return S.H * (x - 63.8) / 2.2;
  if (x > 62.02 && x < 63.8 && y > 31.6 && y < 40.4) return y > 34.05 && y < 37.9 && L.gate && !(cam.y > 34.1 && cam.y < 37.85) ? null : 0;
  if (x >= S.BX0 && x <= S.BX1 && y >= S.BY && y <= S.AY0) return S.H;
  if (x > 82 && x < 84 && y > S.BY - .8 && y < S.BY) return y > S.BY - .4 ? .2 : .1;
  if (y > 1.5 && x > 3 && x < S.MW - 3 && (y < S.BY || (y < 30.2 && (x < S.BX0 - .05 || x > S.BX1 + .05)))) return 0;
  return null;
}
function l20Block(x, y, r) {
  const here = l20Stand(cam.x, cam.y); if (here === null) return false;   // 万一はさまったときは、抜け出せるようにする
  const m = l20n.tr && l20TrainH(l20n.tr, cam.x, cam.y) !== null ? r * .5 : r * .6;
  for (const [dx, dy] of [[-m, -m], [m, -m], [-m, m], [m, m]]) { const h = l20Stand(x + dx, y + dy); if (h === null || Math.abs(h - here) > .17) return true; }
  return false;
}
const l20Aboard = () => !!l20n.tr && Math.abs(cam.y - l20n.tr.ty) < .6 && l20TrainH(l20n.tr, cam.x, cam.y) !== null;

// ================= 電車 =================
function l20Boxes() { const L = l20n; world.boxes = world.base.concat(L.ride && L.ride.stop ? L.ride.stop.boxes : [], L.tr ? L.tr.boxes : []); l20Sort(); }
// 近い箱から描くと、隠れる画素を塗らずに済んで軽い。歩いて離れたら並べ直す
function l20Sort() {
  const x = cam.x, y = cam.y, D = b => Math.hypot(Math.max(b.x0 - x, x - b.x1, 0), Math.max(b.y0 - y, y - b.y1, 0));
  world.boxes = world.boxes.map(b => [D(b), b]).sort((a, b) => a[0] - b[0]).map(q => q[1]); l20n.sx = x; l20n.sy = y;
}
function l20Spawn(e) {
  const L = l20n, S = L20N; L.cur = e; L.tr = l20Build(e.kind, e.track ? 1 : -1, e.dest); L.tr.x = S.CX + (e.track ? 1 : -1) * 104; L.dir = e.track ? -1 : 1; L.v = 0; l20Boxes();
}
function l20Drop() { l20n.tr = null; l20n.ph = 'none'; l20Boxes(); }
function l20Chime(up) { [659, 784, 988, 784].forEach((f, k) => setTimeout(() => blip(up ? f : f * .75, .45, 'sine', .035), k * 210)); }
// 種別ごとの走り出し・止まりぎわの音。Interregio η と Regio η は、早い変調音を出す
function l20Motor(kind, stop) {
  const K = l20Kind(kind);
  if (K.vvvf) {
    const seq = stop ? [880, 784, 698, 622, 554, 494, 440, 392, 330, 262] : [196, 220, 262, 294, 330, 392, 440, 494, 587, 659, 392, 494, 587, 698, 784];
    seq.forEach((f, k) => setTimeout(() => { if (scene === 'level20n' || scene === 'level201n') { blip(f, .11, 'sawtooth', .028); blip(f * 2.01, .09, 'square', .012); } }, k * (stop ? 105 : 82)));
  } else if (K.old) for (let k = 0; k < 9; k++) setTimeout(() => { if (scene === 'level20n' || scene === 'level201n') blip((stop ? 150 - k * 10 : 62 + k * 11), .34, 'sawtooth', .04); }, k * 260);
  else for (let k = 0; k < 7; k++) setTimeout(() => { if (scene === 'level20n' || scene === 'level201n') blip((stop ? 330 - k * 32 : 130 + k * 34) * (K.dim ? .5 : 1), .26, 'triangle', .035); }, k * 190);
}
function l20Doors(open) { noiseHit(.7, 'highpass', 2400, 1, .11, .02); if (open) [740, 587].forEach((f, k) => setTimeout(() => blip(f, .3, 'sine', .04), k * 260)); else for (let k = 0; k < 4; k++) setTimeout(() => blip(880, .09, 'square', .018), k * 150); }
// 走る音。近いほど大きく
function l20Roll(dt, v) {
  const L = l20n; L.rumble -= dt; if (v < .4 || L.rumble > 0) return;
  const d = L.ride ? 0 : Math.max(0, Math.abs(cam.x - L.tr.x) - L.tr.len / 2) + Math.abs(cam.y - L.tr.ty) * .5, k = Math.exp(-d / 26) * Math.min(1, v / 5);
  L.rumble = L.ride ? Math.max(.42, 6 / v) : .22; noiseHit(.5, 'lowpass', 190, 1, .34 * k, .1);
  if (L.ride) { noiseHit(.07, 'bandpass', 430, 2, .2 * k); setTimeout(() => noiseHit(.07, 'bandpass', 390, 2, .17 * k), 130); } else noiseHit(.3, 'bandpass', 720, 1, .09 * k, .05);
}
// 電車を動かす。乗っていれば、一緒に運ぶ
function l20Move(dx) { l20n.tr.x += dx; if (l20n.ride) cam.x += dx; }
function l20DoorPush() {                                     // 扉のところに立っていたら、近い側へ寄せる
  const tr = l20n.tr, v = (cam.y - tr.ty) * tr.side; if (l20TrainH(tr, cam.x, cam.y) === null && (v < .4 || v > .9)) return;
  if (v > .4 && v < .66) cam.y = tr.ty + tr.side * .4; else if (v >= .66 && v < .9) cam.y = tr.ty + tr.side * .92;
}

function l20UpdateStation(dt) {
  const L = l20n, S = L20N, tr = L.tr; L.t += dt;
  const e = L.q[0], onX = cam.x > 61.9 && cam.x < 64 && cam.y > 34 && cam.y < 37.95;
  if (L.ph === 'none') { L.gate = false; if (e && L.min >= e.at - 5) { L.ph = 'warn'; L.t = 0; l20Spawn(e); l20Chime(true); toast(e.kind === 'mel' ? '……発車標に、読めない列車名が出ている。' : `「まもなく、${e.track + 1} 番線に、${L20N_KINDS[e.kind].name}${e.dest === '循環' ? '' : '、' + e.dest + ' 行き'}がまいります」`, 4.5); } }
  else if (L.ph === 'warn') { L.gate = true; if (L.t > 4 && !onX) { L.ph = 'in'; L.t = 0; L.brk = false; } }
  else if (L.ph === 'in') {
    const p = Math.min(1, L.t / 8.5), goal = S.CX, x = goal - L.dir * 104 * (1 - p) * (1 - p); L.v = Math.abs(x - tr.x) / Math.max(dt, .001); tr.x = x;
    if (L.t > 5.6 && !L.brk) { L.brk = true; noiseHit(2.4, 'bandpass', 2900, 14, .09, .5); l20Motor(tr.kind, true); }
    if (p >= 1) { L.ph = 'stop'; L.t = 0; L.v = 0; L.last = tr.kind; L.q.shift(); l20Fill(L.min + 50); l20Doors(true); l20StopMsg(); }
  } else if (L.ph === 'stop') {
    L.gate = false; tr.open = Math.min(1, tr.open + dt * 1.3);
    if (!L.greet && l20Aboard()) { L.greet = true; rustle(); toast(tr.kind === 'mel' ? '薄暗い車内。壁の銘板に「Melancholic」とある。……座席は、どれも冷えきっている。' : `「この電車は、${tr.K.name}です。${L.cur.stops.map(l20Name).join('、')} に停まります」`, 5.5); }
    if (L.t > (tr.kind === 'mel' ? 30 : 22)) { L.ph = 'close'; L.t = 0; l20Doors(false); }
  } else if (L.ph === 'close') {
    L.gate = true; if (L.t > .7) { tr.open = Math.max(0, tr.open - dt * 1.4); if (tr.open < .72) l20DoorPush(); }
    if (tr.open <= 0 && L.t > 2 && !onX) { L.ph = 'out'; L.t = 0; L.greet = false; l20Motor(tr.kind, false); if (l20Aboard()) { L.ride = { i: 0, away: false, t: 0, stop: null }; tr.inside = true; toast('扉が閉まり、電車が動き出した。', 3); } }
  } else if (L.ph === 'out') {                              // 乗っているときは、最後尾までトンネルに入ってから走行中の世界へ
    L.v = Math.min(L20_V, L.v + dt * 2.3); l20Move(L.dir * L.v * dt);
    if (L.ride) { if (Math.abs(tr.x - S.CX) > 67) return l20ToRun(); } else if (Math.abs(tr.x - S.CX) > 112) l20Drop();
  }
  if (L.tr) { l20Roll(dt, L.v); l20Place(L.tr, world); }
  // 電車でトンネルに入ったら、外の景色を消す
  { const tn = cam.x < L20N.WX || cam.x > L20N.EX, w = level20n, D = L20_DAY; if (tn !== !!w.valeOff) { w.valeOff = tn; w.fog = tn ? [8, 8, 8] : D.fog; w.sky = tn ? [3, 3, 3] : D.sky; w.skyLow = tn ? [3, 3, 3] : D.skyLow; for (const b of w.mouth) b.hidden = tn; } }
  // 踏切：赤い灯が交互に点く
  const w = level20n, bl = (performance.now() / 420 | 0) & 1; for (const b of w.xLamps) { const on = L.gate && (b.ph > 0) === !!bl; b.col = on ? [255, 50, 40] : [70, 14, 14]; b.emit = on ? 1.5 : 0; if (!on) b.L = .5; } for (const b of w.xBars) b.hidden = !L.gate;
  L.chime -= dt; if (L.gate && L.chime < 0) { L.chime = .42; const d = Math.hypot(cam.x - 62.9, cam.y - 36); if (d < 34) blip(bl ? 740 : 690, .3, 'sine', .035 * Math.exp(-d / 14)); }
}
function l20StopMsg() {
  const L = l20n, s = l20Stand(cam.x, cam.y); if (cam.y < 24) return;
  if (L.tr.kind === 'mel') toast(s ? '青灰色の電車が止まった。行き先の表示は、消えている。車体に「Melancholic」の文字。' : '電車が止まった。', 5);
  else toast(`${L.cur.track + 1} 番線に ${L.tr.K.name} が到着した。停車駅：${L.cur.stops.map(l20Name).join('・')}`, 5);
}

// ================= 走行中 =================
function l20ToRun() {
  const L = l20n, tr = L.tr, S = L20N;
  const nx = S.CX + ((tr.x - S.CX) % S.PER), d = nx - tr.x; tr.x = nx; cam.x += d;
  world = l20Run(); world.blockFn = l20Block; L.ride.away = true; L.ride.t = 0; L.ph = 'run'; L.t = 0; l20RunLight(true); l20Place(tr, world);
}
// 走行中の世界を、トンネルの中と昼の谷あいで切り替える
function l20RunLight(tun) {
  const w = l20Run(), D = L20_DAY; l20n.tun = tun; w.base = tun ? w.baseTun : w.baseDay; [w.lmap, w.fmap] = tun ? w.maps.tun : w.maps.day; w.valeOff = tun;
  w.fog = tun ? [8, 8, 8] : D.fog; w.sky = tun ? [3, 3, 3] : D.sky; w.skyLow = tun ? [3, 3, 3] : D.skyLow; l20Boxes();
}
function l20UpdateRide(dt) {
  const L = l20n, r = L.ride, tr = L.tr, S = L20N; L.t += dt; r.t += dt;
  const next = L.cur.stops[r.i];
  if (L.ph === 'run') {
    L.v = Math.min(L20_V, L.v + dt * 2.3);
    if (L.tun && !L.under && tr.kind !== 'mel' && r.t > 3) { l20RunLight(false); noiseHit(.9, 'highpass', 900, 1, .1, .1); if (!r.day) { r.day = true; toast('トンネルを抜けた。窓いっぱいに、山の緑が流れていく。', 3.5); } }
    if (tr.kind === 'mel') { if (!r.m1 && L.t > 3) { r.m1 = true; toast('トンネルが、終わらない。窓の外を、同じ灯りが何度も通り過ぎていく。', 5); } if (L.t > 14) return l20Leave('LEVEL 53 η', '電車が、速度を落とした。錆びた鉄の匂いがする。'); }
    else if (next) {
      if (!r.said && L.t > 4) { r.said = true; l20Chime(false); toast(`「次は、${l20Name(next)}、${l20Name(next)}です」`, 4.5); }
      if (L.t > 11) { L.ph = 'brake'; L.t = 0; r.left = L.v * 4.6; r.stop = l20StopBoxes(L.cur.track, tr.x + L.dir * r.left, tr.len, l20Name(next), L.under); r.dec = L.v * L.v / (2 * r.left); l20Boxes(); l20Motor(tr.kind, true); }
    } else { if (!r.said && L.t > 3) { r.said = true; toast(`「ご乗車ありがとうございました。この電車は、折り返し、二月駅${L.under ? 'の地下ホーム' : ''}に停まります」`, 5); } if (L.t > 10) return l20Return(); }
    l20Move(L.dir * L.v * dt);
  } else if (L.ph === 'brake') {
    L.v = Math.max(.25, Math.sqrt(2 * r.dec * Math.max(0, r.left))); const s = Math.min(r.left, L.v * dt); r.left -= s; l20Move(L.dir * s);
    if (r.left <= .001) { L.ph = 'stop'; L.t = 0; L.v = 0; l20Doors(true); toast(`${l20Name(next)} に着いた。扉の外に、見知らぬホームがある。（降りると、その階層に着く）`, 5.5); }
  } else if (L.ph === 'stop') {
    tr.open = Math.min(1, tr.open + dt * 1.3);
    if ((cam.y - tr.ty) * tr.side > 1) return l20Leave(next, `ホームに降りた。……後ろで、扉が閉まる音がした。`);
    if (L.t > 20) { L.ph = 'close'; L.t = 0; l20Doors(false); }
  } else if (L.ph === 'close') {
    if (L.t > .7) { tr.open = Math.max(0, tr.open - dt * 1.4); if (tr.open < .72 && (cam.y - tr.ty) * tr.side > .4) cam.y = tr.ty + tr.side * .4; }
    if (tr.open <= 0 && L.t > 2) { L.ph = 'run'; L.t = 0; r.i++; r.said = false; l20Motor(tr.kind, false); }
  }
  // 16 マスごとに同じなので、気づかれないように巻き戻す
  const off = tr.x - S.CX; if (Math.abs(off) >= S.PER) { const d = -Math.sign(off) * S.PER; tr.x += d; cam.x += d; if (r.stop) { r.stop.x0 += d; r.stop.x1 += d; for (const b of r.stop.boxes) { b.x0 += d; b.x1 += d; } } }
  if (r.stop && L.ph === 'run' && Math.min(Math.abs(r.stop.x0 - cam.x), Math.abs(r.stop.x1 - cam.x)) > 48 && (cam.x < r.stop.x0 || cam.x > r.stop.x1)) { r.stop = null; l20Boxes(); }
  if (L.under) for (const b of l20Run().tunWalls) b.hidden = !!r.stop && b.side === L.cur.track && b.x1 > r.stop.x0 && b.x0 < r.stop.x1;   // 停車するホームの所だけ、トンネルの壁を開ける
  l20Roll(dt, L.v); l20Place(tr, world);
}
// 電車を降りて、その階層へ
function l20Leave(name, text) {
  const L = l20n; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); toast(text, 4); fadeTo(1, 1.5);
  setTimeout(() => { if (!l20On(L)) return; animFn = null; moveMul = 1; fxFilter = ''; if (!l20Go(name, 'train')) { L.busy = false; l20Return(); } }, 1900);
}
// 折り返して、二月駅へ
function l20Return() {
  const L = l20n; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, .8);
  setTimeout(() => {
    if (!l20On(L)) return; if (L.under) return l21Return(); const S = L20N, tr = L.tr; cam.x += S.CX - tr.x; tr.x = S.CX; world = level20n; L.ride = null; tr.inside = false; L.v = 0; L.ph = 'stop'; L.t = 0; L.greet = true; tr.open = 0; L.min += 40; L.q = []; l20Fill(L.min + 50);
    l20Boxes(); l20Place(tr, world); L.busy = false; state = 'game'; fadeTo(0, 1.2); l20Doors(true); toast('……二月駅に戻ってきた。扉が開いている。', 4.5);
  }, 1100);
}

// ================= 出口 =================
// 実装済みならその階層へ。未作成なら、メッセージのあと put の場所へ戻る
function l20Try(name, text, back, put, wait = 1500) {
  const L = l20n; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, wait / 1200);
  setTimeout(() => {
    if (!l20On(L)) return; animFn = null; moveMul = 1; fxFilter = '';
    if (l20Key(name)) return l20Go(name, 'station');
    unlockMouse();
    showMsg(`<div>${l20Name(name)}</div><div class="jp">${text}<br>この先（${name.replace(' η', 'η')}）は……まだ作られていません。</div><div class="k">PRESS ENTER</div>`, () => {
      if (!l20On(L)) return; placePlayer(level20n.at[put]); cam.pitch = 0; cam.h = level20n.eye + (l20Stand(cam.x, cam.y) || 0); L.busy = false; L.outT = 0; state = 'game'; fadeTo(0, 1.5); toast(back, 5);
    });
  }, wait);
}
const L20_OUT = ['Level 6 η', 'Level 17 η', 'Level 69 η', 'Level 29', 'The Void'];
const L20_OUT_TEXT = { 'Level 6 η': '霧の奥が、急に暗くなった。伸ばした手の先さえ、もう見えない。', 'Level 17 η': '枝が頬をかすめた。いつの間にか、深い森の中を歩いている。', 'Level 69 η': '遠くに、小さな灯りがひとつ見えた。足もとは、柔らかい草に変わっている。', 'Level 29': '霧が出てきた。舗装の割れた道と、人のいない町の影が見える。' };
function l20OutThere() {
  const L = l20n, ok = L20_OUT.slice(0, 4).filter(n => l20Has(n)), to = Math.random() < .36 ? 'The Void' : ok.length ? pick(ok) : '';
  // 霧の先の階層がまだ無ければ、歩いた分だけ戻ってくる
  if (!to) { L.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, 1.2); return setTimeout(() => { if (!l20On(L)) return; placePlayer(level20n.at.wait); cam.pitch = 0; cam.h = level20n.eye + (l20Stand(cam.x, cam.y) || 0); L.busy = false; L.outT = 0; state = 'game'; fadeTo(0, 1.5); toast('霧の中を、まっすぐ歩いた。……気がつくと、待合室のベンチに座っていた。', 5); }, 1500); }
  if (to === 'The Void') { L.busy = true; state = 'transition'; setPrompt(''); toast('踏み出した足の下に、地面が無かった。', 3); fadeTo(1, 1.2); return setTimeout(() => { if (l20On(L)) { moveMul = 1; enterVoid('noclip'); } }, 1500); }
  l20Try(to, L20_OUT_TEXT[to], '……気がつくと、待合室のベンチに座っていた。靴に、湿った土がついている。', 'wait');
}
SPRITE_LABEL.u20under = '[E] 地下ホームへ下りる';
SPRITE_USE.u20under = () => { for (let k = 0; k < 5; k++) setTimeout(() => stairStep(k), k * 330); l20Try('Level 20.1 η', '階段は、折り返しながらどこまでも下りていく。下のほうで、風が低く鳴っている。', '長い階段を上りなおして、ホームに戻った。', 'under', 1900); };
// 眠る
SPRITE_LABEL.u20bed = () => l20n && !l20n.busy ? '[E] ベンチで眠る' : '';
SPRITE_USE.u20bed = s => {
  const L = l20n; if (L.busy || L.ride) return;
  if (L.ph !== 'none') return toast('電車が来ている。……眠るなら、行ってしまってからにしよう。', 3.5);
  rustle(); toast('ベンチに横になった。ストーブの火が、ゆっくりと揺れている。', 3);
  if (l20Has('Level 20.2 η') && Math.random() < .2) return l20Try('Level 20.2 η', '目を閉じると、電車の音が聞こえた。……同じ駅の、少しだけちがう待合室で目を開ける。', '……もう一度、目が覚めた。いつもの待合室だ。', 'wait', 2200);
  L.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, 1.8);
  setTimeout(() => { if (!l20On(L)) return; L.min += 90 + Math.random() * 120; L.q = []; l20Fill(L.min + 12); l20Boards(); placePlayer({ x: s.sx, y: s.sy, a: s.sa }); L.busy = false; state = 'game'; fadeTo(0, 2); toast(`少し眠っていたらしい。時計は ${l20Hm(L.min)} を指している。夢の中でも、電車を待っていた気がする。`, 5.5); }, 3000);
};
SPRITE_LABEL.u20bench = () => l20n.sit ? '' : '[E] ベンチに座る';
SPRITE_USE.u20bench = s => { rustle(); placePlayer({ x: s.sx, y: s.sy, a: s.sa }); l20n.sit = { x: cam.x, y: cam.y }; toast(pick(['冷たいベンチに座って、線路を眺めた。レールの先は、トンネルの暗がりに消えている。', '誰かが忘れた新聞が、足もとにある。日付は、すべて二月だ。', '斜面の木が、風でゆっくり揺れている。……電車が来るまで、することは何も無い。']), 4.5); };
SPRITE_LABEL.u20table = '[E] 列車時刻表を見る';
SPRITE_USE.u20table = () => openReader(l20Pages());
SPRITE_LABEL.u20map = '[E] 路線図を見る';
SPRITE_USE.u20map = () => toast('何本もの線が、この駅で一度だけ交わっている。……駅の名前は、どれも数字だ。運行指令は「1216η」にあるらしい。', 5.5);
SPRITE_LABEL.u20wifi = '[E] Wi-Fi につなぐ';
SPRITE_USE.u20wifi = () => { blip(1200, .08, 'sine', .04); toast(l20n.msg.wifi ? pick(['ニュースサイトが開ける。見出しは今日のものだ。……「表」の世界の。', '天気予報は、くもり。地域の名前の所だけが空白になっている。', '掲示板の書き込み：「二月駅で降りたけど、外には出ないほうがいい」', '掲示板の書き込み：「青い灰色の電車には、乗らないほうがいいです。寂しくなるので」']) : 'Wi-Fi「February_Free」。パスワードは要らなかった。……電波は、とても強い。', 5.5); l20n.msg.wifi = true; };
SPRITE_LABEL.u20vend = '[E] 自動販売機のボタンを押す';
SPRITE_USE.u20vend = () => {
  noiseHit(.12, 'bandpass', 900, 3, .2);
  if (l20n.drinks >= 2) return toast('ボタンを押しても、もう何も落ちてこない。「売切」の赤い字が点いている。', 3.5);
  l20n.drinks++; setTimeout(() => noiseHit(.25, 'lowpass', 300, 1, .5), 350);
  if (l20n.drinks === 1) { l110s.bagW++; l110Save(); toast(`お金を入れる前に、ガタンと瓶が落ちてきた。アーモンドウォーターだ。鞄に入れた。（水 ${l110s.bagW}・食べ物 ${l110s.bagF}）`, 5); }
  else { setTimeout(gulp, 900); toast('温かい缶のお茶が出てきた。「表」の世界で、よく見かける味だ。……少しだけ、帰りたくなった。', 5); }
};
SPRITE_LABEL.u20stove = '[E] ストーブにあたる';
SPRITE_USE.u20stove = () => toast('石油ストーブの火に、手をかざした。灯油は、減っていないように見える。', 4);
SPRITE_LABEL.u20sink = '[E] 顔を洗う';
SPRITE_USE.u20sink = () => { noiseHit(1.2, 'highpass', 1800, 1, .1, .1); toast('水は冷たく、澄んでいた。鏡の中の自分は、ひどく眠そうな顔をしている。', 4.5); };
SPRITE_LABEL.u20wc = '[E] 水を流す';
SPRITE_USE.u20wc = () => { noiseHit(2.2, 'lowpass', 700, 1, .25, .2); toast('水はちゃんと流れた。よく掃除されている。……誰が、しているのだろう。', 4); };

// 時刻表：いま走っている列車と、表の全部。行き先がまだ無い駅は「休」
function l20Pages() {
  const ks = Object.keys(L20N_KINDS).filter(k => k !== 'mel'), hr = K => K.hours.map(([a, b]) => a === 0 && b === 24 ? '終日' : `${a}〜${b > 24 ? '翌' + (b - 24) : b} 時`).join('・');
  const pages = [`<h3>二月駅 列車のご案内</h3><p>運賃は無料です。改札はありません。</p>${ks.map(k => { const K = L20N_KINDS[k], l = l20Live(k); return `<p><b>${K.name}</b>（${K.track + 1} 番線・${hr(K)}・${K.freq}・${K.cls}）<br>${l.length ? '営業中：' + l.map(l20Name).join('、') : '運休：開業している停車駅がありません'}</p>`; }).join('')}<p>※開業していない駅へ行く列車は、運休しています。</p>`];
  const head = ['ホームライナー', '特別快速', 'TLK', 'Interregio', 'Regio', '各停(異)'], cell = { o: '○', '.': '｜', E: '●', '-': '' };
  for (let i = 0; i < L20N_TABLE.length; i += 30) pages.push(`<h3>停車駅一覧（${i / 30 + 1}）</h3><p>○ 停車　｜ 通過　● 終点　<b>太字</b>：営業中　うすい字：未開業</p><table style="width:100%;border-collapse:collapse;font-size:12px;text-align:center"><tr><th></th>${head.map(h => `<th style="font-size:10px">${h}</th>`).join('')}</tr>${L20N_TABLE.slice(i, i + 30).map(([n, c]) => { const on = l20Key(n); return `<tr style="${on ? 'font-weight:bold' : 'opacity:.55'}"><td style="text-align:left">${n}</td>${[...c].map(q => `<td>${cell[q]}</td>`).join('')}</tr>`; }).join('')}</table>`);
  pages.push(`<h3>普通列車のご案内</h3>${Object.keys(L20N_LOCAL).map(k => `<p><b>${L20N_KINDS[k].name}</b><br>${l20Stops(k).map(n => l20Key(n) ? `<b>${l20Name(n)}</b>` : l20Name(n) + '（未開業）').join('、')}</p>`).join('')}<p>2両・ワンマンの列車は、深夜には運行しません。</p>`);
  return pages;
}

// ================= 毎フレーム =================
function updateLevel20n(dt) {
  const L = l20n; if (!L) return; lightLevel = L20_LIGHT; if (state === 'pause') return;
  if (state !== 'game' && state !== 'reading') return;
  if (state === 'reading' && !L.ride) return;
  if (L.sit && Math.hypot(cam.x - L.sit.x, cam.y - L.sit.y) > .05) L.sit = null;
  if (L.ride && L.ride.away) l20UpdateRide(dt); else { L.min += dt; l20UpdateStation(dt); if (l20On(L) && !(L.ride && L.ride.away)) l20Boards(); }
  if (!l20On(L) || state !== 'game') return;
  if (!(Math.hypot(cam.x - L.sx, cam.y - L.sy) < 2.5)) l20Sort();
  const h = l20Stand(cam.x, cam.y), sway = L.ride ? Math.sin(performance.now() / 210) * .0035 * Math.min(1, L.v / 6) + Math.sin(performance.now() / 640) * .005 * Math.min(1, L.v / 6) : 0;
  if (h !== null) cam.h += (world.eye + h - (L.sit ? .14 : 0) + sway - cam.h) * (1 - Math.exp(-dt * 11));
  if (!L.ride) {
    const out = cam.y < L20N.BY - .8 || (cam.y < 30.2 && (cam.x < L20N.BX0 - .05 || cam.x > L20N.BX1 + .05)), d = Math.hypot(cam.x - 83, Math.min(0, cam.y - 24));
    { const hh = (L.min / 60) % 24; if ((hh > 19 || hh < 4) && !L.msg.sun) { L.msg.sun = true; toast(`時計は ${l20Hm(L.min)}。……夜のはずなのに、日は少しも傾いていない。`, 5); } }
    level20n.fogK = cheat.bright ? .012 : level20n.baseFogK + (out ? Math.min(.12, Math.max(0, d - 4) * .009) : 0);
    if (out) {
      L.outT += dt; L.odd -= dt;
      if (!L.msg.out && L.outT > (L.how === 'l11' ? 8 : 0)) { L.msg.out = true; toast('駅舎の外は、よく晴れている。……なのに、道の先だけが白い霧で見えない。「外へ出ないでください」と書いてあった。', 5.5); }
      if (L.odd < 0) { L.odd = 6 + Math.random() * 8; const r = Math.random(); if (r < .34) noiseHit(2.6, 'bandpass', 260 + Math.random() * 200, 9, .16, .9); else if (r < .67) for (let k = 0; k < 4; k++) setTimeout(() => noiseHit(.12, 'lowpass', 240, 1, .22), k * 420); else blip(150 + Math.random() * 60, 2.4, 'sine', .03); }
      if (!L.sh && L.outT > 5 && d > 5) { const a = Math.atan2(cam.y - 26, cam.x - 83) + (Math.random() - .5) * .7, q = 8; L.sh = { x: cam.x + Math.cos(a) * q, y: cam.y + Math.sin(a) * q, w: .4, h: 1, tex: zhLongTex, r: 0, al: 1 }; if (L.sh.y > 2 && L.sh.y < 25) level20n.sprites.push(L.sh); }
      if (d > 14.5) return l20OutThere();
    } else L.outT = 0;
    if (L.sh && level20n.sprites.includes(L.sh) && (Math.hypot(L.sh.x - cam.x, L.sh.y - cam.y) < 5 || !out)) { level20n.sprites = level20n.sprites.filter(s => s !== L.sh); if (out) { L.shN = (L.shN || 0) + 1; noiseHit(.9, 'lowpass', 300, 1, .2, .3); if (L.shN === 1) toast('……今、誰かが立っていた気がする。', 3.5); } }
    if (cam.x > 104 && cam.y > 37.7 && !L.msg.exp && l20Has('Level 20.01 η')) { L.msg.exp = true; toast('「優等列車」と書かれた看板が、通路の奥を指している。', 4); }
    if (cam.x > 112.9 && cam.y > 37.7) return l20Try('Level 20.01 η', '看板に沿って歩き続けた。床の赤い線が、いつの間にか絨毯に変わっている。', '赤い線を逆にたどって、いつものホームに戻った。', 'exp');
    L.windT -= dt; if (L.windT < 0) { L.windT = 5 + Math.random() * 6; noiseHit(4, 'bandpass', 900, .6, out ? .035 : .022, 1.8); if (Math.random() < .55) l20Bird(); }
  }
  setPrompt(useLabel());
}

// ================= ほかの階層からの入口 =================
const l20From = { level0: 'l0', level1: 'l1', level4: 'l4' };
function l20Walk(how, stairs) {
  const from = scene; state = 'transition'; setPrompt(''); if (stairs) for (let k = 0; k < 6; k++) setTimeout(() => stairStep(k), k * 340); else noiseHit(.8, 'bandpass', 320, 3, .3, .08);
  fadeTo(1, stairs ? 1.9 : 1.2); setTimeout(() => { if (scene !== from) return; animFn = null; moveMul = 1; fxFilter = ''; enterLevel20n(how); }, stairs ? 2300 : 1600);
}
CELL_USE[T_20DOWN] = { label: () => '[E] 駅の入口の階段を下りる', use: () => l20Walk('l0', true) };
CELL_USE[T_20TRAIN] = { label: () => '[E] 電車のロゴの扉を開ける', use: () => l20Walk('l1') };
CELL_USE[T_20METRO] = { label: () => '[E] 地下鉄のロゴの扉を開ける', use: () => l20Walk('l4') };
