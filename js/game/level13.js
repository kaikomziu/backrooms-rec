// ---------- Level 13（The Infinite Apartments：無限マンション） ----------
// ・危険度 2/5。1980 年代風のマンションが、横にも上にも果てしなく続く。敵は出ない
// ・廊下の灯りは、15 時間ついて 9 時間消えるのを繰り返す（ここでは L13_ON 秒と L13_OFF 秒）。切り替わりの前に、しばらくちらつく
// ・部屋では電気も水道も使える。食べ物は長持ちする物だけ。洋服だんすなどは、どれも空っぽ。窓は無い
// ・ほかの階へは階段で。1 階から順に上るしかない。種の下 3 桁が階数で、同じ種なら同じ階になる（l13Go）
// ・入口：Level 12 で約 1 時間たつ / Level 11 のマンション / Level -2 の黄色い壁（未作成）
// ・出口：錆びたパイプを掴む → Level 3 / エレベーター → Level 0・1・2 など / 床へ外れ落ちる → Level 14（上の階からだと、1 階ずつ床を突き抜けて落ちる）
//   未作成：赤い壁へ外れ落ちる → Level -1 / 非常口 → Level !
let level13 = null, l13 = null, l13Via = -1;
const L13_ON = 180, L13_OFF = 108, L13_WARN = 14, L13_KEY = 'brrec-l13';
const l13C = { t: 0 };                                       // 灯りの周期（階を移っても続く）

function enterLevel13(how) {
  if (how === 'rewind') { const s = +localStorage.getItem(L13_KEY); if (s > 1000) forcedSeed = s; }
  if (forcedSeed === null) forcedSeed = (1 + (Math.random() * 2e6 | 0)) * 1000 + 1;    // はじめて来たときは 1 階
  const stairs = how === 'up' || how === 'down', via = l13Via, old = l13; l13Via = -1;
  level13 = buildLevel13(levelSeed()); level13.seed = lastSeed;
  const w = level13;
  const from = scene; world = w; scene = 'level13';
  animFn = null; fxFilter = ''; lightLevel = 1; moveMul = 1;
  setLevelName('LEVEL 13');
  saveProgress('level13'); if (!MP.active) localStorage.setItem(L13_KEY, w.seed);
  if (from !== 'level13') l13C.t = 0;
  l13 = { msg: stairs && old ? old.msg : {}, h: 0, px: 0, py: 0, walk: 0, push: 0, dig: 0, evT: 16 + Math.random() * 14, flT: 0, busy: false };
  placePlayer(stairs ? l13Front(w, via, how === 'up' ? 'dn' : 'up') : w.spawn); l13.px = cam.x; l13.py = cam.y;
  l13Audio();
  if (humGain) humGain.gain.setTargetAtTime(.012, actx.currentTime, .4);
  state = 'transition'; if (!stairs) doGlitch(.4); fadeTo(0, stairs ? 1 : 2.2, how === 'lost' ? '#fff' : '#000');
  setTimeout(() => { if (state === 'transition' && scene === 'level13' && !l13.busy) state = 'game'; }, stairs ? 500 : 1000);
  const f = w.floorNo, msg = how === 'rewind' ? `……テープはここから続いている。マンションの ${f} 階だ。`
    : how === 'up' ? `${f} 階。……下の階と、まったく同じ廊下に見える。` : how === 'down' ? `${f} 階に下りた。${f === 1 ? 'これより下へ行く階段は無い。' : ''}`
    : how === 'fell' ? '……気がつくと、1 階の廊下に倒れていた。' : how === 'apart' ? 'エレベーターホールの角を曲がると、同じ扉の並ぶ廊下が、果てしなく続いていた。入ってきた玄関は、もう見えない。'
    : how === 'lost' ? '気がつくと、同じ扉の並ぶ廊下に立っていた。……街の壁に沈んでから、1 時間ほど過ぎている。そのあいだのことは、何も覚えていない。'
    : how === 'pain' ? '気がつくと、同じ扉の並ぶ廊下に立っていた。何も覚えていない。……ただ、途方もなく痛かったことだけが、体に残っている。' : '同じ扉の並ぶ、マンションの廊下だ。丸い灯りが、奥までずっと続いている。';
  setTimeout(() => { if (scene === 'level13') toast(msg, stairs ? 3.5 : 7); }, stairs ? 500 : 1900);
}
function l13Say(id, s, sec = 5) { if (l13.msg[id]) return false; l13.msg[id] = true; toast(s, sec); return true; }

// ---------- 音 ----------
let l13Snd = null;
function l13Audio() {
  if (!actx || l13Snd) return;
  const loop = (type, freq, q) => { const s = actx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const f = actx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = actx.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(bus); s.start(0, Math.random()); return { f, g }; };
  l13Snd = { air: loop('lowpass', 150, .8), tv: loop('highpass', 2400, .4) };
}
function l13Quiet() { if (l13Snd) for (const k in l13Snd) l13Snd[k].g.gain.setTargetAtTime(0, actx.currentTime, .25); }
function l13Step() {
  const w = level13, k = w.kind[w.I(Math.floor(cam.x), Math.floor(cam.y))];
  if (k === K13.hall || k === K13.live || k === K13.bed) { noiseHit(.16, 'lowpass', 250 + Math.random() * 80, 1, .3); noiseHit(.1, 'bandpass', 1500, 1, .03, .02); return; }   // カーペット
  noiseHit(.07, 'bandpass', 1300 + Math.random() * 300, 1.3, .16); noiseHit(.1, 'lowpass', 200, 1, .22); if (k >= K13.up) setTimeout(() => noiseHit(.3, 'bandpass', 900, 1, .06), 150);
}
// どこか遠くの物音
const L13_EV = [() => { for (let k = 0; k < 6; k++) setTimeout(() => noiseHit(.12, 'lowpass', 120, 1, .16), k * 520); l13Say('steps', '……上の階で、足音がした。', 4); },
  () => { noiseHit(.25, 'lowpass', 190, 1, .28, .005); setTimeout(() => noiseHit(.5, 'bandpass', 420, 1, .05), 120); l13Say('slam', '廊下のずっと奥で、扉の閉まる音がした。', 4); },
  () => { for (let k = 0; k < 4; k++) setTimeout(() => blip(170 + k * 13, .16, 'triangle', .022), k * 260); }, () => noiseHit(2.6, 'bandpass', 500, 2.5, .035, .5)];

// ---------- 廊下の灯り ----------
function l13Power(dt) {
  const w = level13, C = l13C, T = L13_ON + L13_OFF; if (state === 'game') C.t = (C.t + dt) % T;
  const on = C.t < L13_ON, left = (on ? L13_ON : T) - C.t; let p = on ? 1 : 0;
  if (left < L13_WARN) {                                     // 切り替わりの前触れ
    if ((l13.flT -= dt) < 0) { l13.flT = Math.random() < .5 ? .04 + Math.random() * .1 : .2 + Math.random() * left * .1; l13.flV = l13.flV ? 0 : 1; if (state === 'game') blip(110, .03, 'square', .012); }
    p = on ? (l13.flV ? .28 + Math.random() * .3 : 1) : l13.flV ? .35 + Math.random() * .4 : 0;
    if (state === 'game') l13Say(on ? 'warn' : 'warn2', on ? '灯りが、ちらつき始めた。……もうすぐ、消えるのかもしれない。' : '廊下の灯りが、また瞬き始めた。', 5);
  }
  if (l13.on !== on) { if (l13.on !== undefined) { noiseHit(.2, 'lowpass', 160, 1, .5, .004); if (!on) { l13Say('off', '廊下の灯りが、いっせいに消えた。……ライトを点けるか、どこかの部屋で待とう。部屋の電気は点くはずだ。', 6.5); } } l13.on = on; }
  w.power += (p - w.power) * Math.min(1, dt * 30);
  if (humGain) humGain.gain.setTargetAtTime(.012 * w.power, actx.currentTime, .1);
}

// ---------- 毎フレーム ----------
function updateLevel13(dt) {
  if (!l13) return;
  const w = level13;
  l13Power(dt);
  for (let i = 1; i < w.feats.length; i++) { const f = w.feats[i]; if (f.k !== 'door' && f.k !== 'elev') continue; const to = w.map[i] ? 1 : 0; if (f.o !== to) f.o = to > f.o ? Math.min(1, f.o + dt * (f.k === 'elev' ? .9 : 2.4)) : Math.max(0, f.o - dt * (f.k === 'elev' ? .9 : 2.6)); }   // 扉の動き（w.map は開け閉めの状態。仲間にも送る）
  const ci = w.I(Math.floor(cam.x), Math.floor(cam.y)), k = w.kind[ci], q = w.units[w.uIdx[ci]], [u, v] = q ? apLocal(q, cam.x, cam.y) : [0, 0];
  // 階段の高さ
  const up = k === K13.up ? 1 : k === K13.dn ? -1 : 0, z = up ? up * Math.max(0, Math.min(8, Math.ceil((v - .3) / .17))) * .105 : 0; l13.h += (z - l13.h) * (1 - Math.exp(-dt * 9));
  if (state === 'game') cam.h = w.eye + l13.h;
  if (l13Snd) { const t = actx.currentTime, tv = q && q.home && q.tv && k >= 2 && k <= 5 ? .05 : 0; l13Snd.air.g.gain.setTargetAtTime(.13, t, .5); l13Snd.tv.g.gain.setTargetAtTime(tv, t, .15); }
  if (state !== 'game') return;
  const moved = Math.hypot(cam.x - l13.px, cam.y - l13.py); l13.walk += moved; l13.px = cam.x; l13.py = cam.y;
  if ((l13.evT -= dt) < 0) { l13.evT = 24 + Math.random() * 30; pick(L13_EV)(); }
  if (l13.walk > 30) l13Say('far', 'どこまで歩いても、同じ扉、同じ壁紙。……番号だけが、増えていく。', 5);
  if (up) { if (v > .5) l13Say(up > 0 ? 'climb' : 'desc', up > 0 ? '階段の先は、暗くて見えない。' : '下の階の廊下が、ぼんやり見える。', 3); if (v > 1.2) return l13Go(w.floorNo + up, up > 0 ? 'up' : 'down', q.n); }
  if (k === K13.elev && v > .42) return l13Ride(q);
  if (k >= 2 && k <= 5) l13Say('home', q.on ? '誰かの家だ。……ついさっきまで、暮らしていたように見える。けれど、窓がひとつも無い。' : '誰かの家だ。暗い。……入口のそばの壁に、スイッチがある。', 5.5);
  // 赤い壁に体を押し付け続けると、外れ落ちる
  const L = l13Look(), F = keys.KeyW || keys.ArrowUp || touchMove.y > .5;
  if (L && L.f && L.f.k === 'red' && k === K13.hall && L.d < 1.2) l13Say('red', 'ここだけ、壁が赤くなっている。……触れると、かすかに沈む。', 5);
  if (F && moved < .004 && L && L.f && L.f.k === 'red' && k === K13.hall && L.d < .45) {
    l13.push += dt; if (l13.push > 1.4) l13Say('push', '体が、壁に沈んでいく。……まだ、引き返せる。', 3);
    if (l13.push > 3.8) { l13.push = 0; l13.msg.push = false; return l13NotYet('LEVEL -1', '赤い壁を抜けると、足もとが固くなった。湿った、コンクリートの匂いがする。<br>この先（Level -1）は……まだ作られていません。', '……気がつくと、赤い壁の前に立っていた。', '#400a08'); }
  } else if (moved > .004) { l13.push = 0; l13.msg.push = false; }
  if (moved > .02) l13.dig = 0;
  setPrompt(useLabel());
}
// 目の前の辺（扉・壁）。{ e:種類, f:その辺の物, d:距離 }
function l13Look(max = 1.15) {
  const w = level13, dx = Math.cos(cam.a), dy = Math.sin(cam.a); let X = Math.floor(cam.x), Y = Math.floor(cam.y);
  for (let d = .02; d < max; d += .02) {
    const x = Math.floor(cam.x + dx * d), y = Math.floor(cam.y + dy * d);
    if (x !== X) { const i = w.I(Math.max(x, X), Y), e = w.EV[i], f = w.feats[w.FV[i]]; if (e && !(e === E13.way && Math.abs(cam.y + dy * d - Y - .5) < L13.DW) && e !== E13.wide) return { e, f, d }; X = x; }
    if (y !== Y) { const i = w.I(X, Math.max(y, Y)), e = w.EH[i], f = w.feats[w.FH[i]]; if (e) return { e, f, d }; Y = y; }
  }
  return null;
}
function l13Home() { const w = level13, i = w.I(Math.floor(cam.x), Math.floor(cam.y)), n = w.uIdx[i]; return n >= 0 && w.units[n].home ? w.units[n] : null; }
function l13Thing() {                                        // 目の前の家具
  const q = l13Home(); if (!q) return null; const [u, v] = apLocal(q, cam.x, cam.y), du = Math.sin(cam.a), dv = Math.cos(cam.a) * q.s; let best = null, bd = 9;
  const back = v > 2, right = q.flip ? u < 2 : u > 2;
  for (const s of q.home.use) { const a = s.u - u, b = s.v - v, d = Math.hypot(a, b); if ((s.v > 2) !== back || (back && (q.flip ? s.u < 2 : s.u > 2) !== right)) continue; if (d < s.r + .15 && d < bd && (a * du + b * dv) / d > .55) { bd = d; best = s; } }
  return best && { q, s: best };
}

// ---------- 触れるもの ----------
const L13_THING = {
  tv: ['[E] テレビのつまみを回す', q => { q.tv = !q.tv; blip(300, .04, 'square', .04); toast(q.tv ? 'テレビが点いた。……どのチャンネルも、砂嵐だ。' : 'テレビを消した。', 4); }],
  sofa: ['[E] ソファに座って休む', () => toast('深く沈むソファだ。……壁の時計は無い。何時なのか、分からない。', 4.5)],
  shelf: ['[E] 本棚を見る', () => toast(pick(['百科事典が、A から順に並んでいる。中は、どのページも白紙だった。', '料理の本と、旅行の本。写真に写っている人の顔だけが、ぼやけている。', '1983 年の雑誌。表紙の写真は、この部屋だ。']), 5)],
  table: ['[E] 食卓を見る', () => toast('椅子が 2 脚。塵ひとつ、積もっていない。', 4)],
  fridge: ['[E] 冷蔵庫を開ける', q => l13Food(q, 'fridge', '缶詰のスープと、瓶詰めの野菜。……腐るような物は、ひとつも入っていない。')],
  cup: ['[E] 戸棚を開ける', q => l13Food(q, 'cup', '乾パンと、豆の缶詰が並んでいる。')],
  sink: ['[E] 蛇口をひねる', q => l13Water(q)], basin: ['[E] 蛇口をひねる', q => l13Water(q)],
  bed: ['[E] 寝台で眠る', () => l13Sleep()],
  closet: ['[E] 洋服だんすを開ける', () => { noiseHit(.4, 'bandpass', 500, 4, .12, .06); toast(l13.msg.closet ? 'ここも、空っぽだ。' : 'ハンガーが並んでいるだけで、中は空っぽだった。', 4); l13.msg.closet = true; }],
  tub: ['[E] 浴槽を見る', () => toast('ピンク色の浴槽。栓は抜けていて、乾いている。', 4)],
};
function l13Food(q, id, text) { noiseHit(.25, 'lowpass', 300, 1, .25, .02); if (q.took[id]) return toast('さっき、もらってしまった。もう残っていない。', 3.5); q.took[id] = true; l110s.bagF++; l110Save(); rustle(); toast(`${text}\n食べ物を、鞄に入れた。（水 ${l110s.bagW}・食べ物 ${l110s.bagF}）`, 5.5); }
function l13Water(q) { noiseHit(1.6, 'bandpass', 1900, .8, .12, .1); if (q.took.water) return toast('冷たい水が、勢いよく出た。……止めると、また静かになった。', 4); q.took.water = true; l110s.bagW++; l110Save(); toast(`冷たい水が、勢いよく出た。空き瓶に汲んで、鞄に入れた。（水 ${l110s.bagW}・食べ物 ${l110s.bagF}）`, 5); }
function l13Sleep() {
  state = 'transition'; setPrompt(''); rustle(); const h = cam.h; let t = 0; animFn = dt => { t += dt; cam.h = Math.max(.42, h - t * .3); cam.pitch = Math.min(PH * .3, t * 45); };
  toast('知らない誰かの寝台に、横になった。', 3); fadeTo(1, 2.2);
  setTimeout(() => {
    if (scene !== 'level13') return; const on = l13C.t < L13_ON, left = (on ? L13_ON : L13_ON + L13_OFF) - l13C.t, hr = Math.max(1, Math.round(on ? left / L13_ON * 15 + 9 : left / L13_OFF * 9)); clock += hr * 3600; l13C.t = 0; l13.on = true; l13.flV = 0;
    animFn = null; cam.h = h; cam.pitch = 0; state = 'game'; fadeTo(0, 2); toast(`目が覚めた。${hr} 時間ほど眠っていたらしい。……廊下の灯りが、点いている。`, 5);
  }, 3400);
}
const l13OnFloor = () => cam.pitch < -PH * .3 && level13.kind[level13.I(Math.floor(cam.x), Math.floor(cam.y))] === K13.hall;
FLOOR_USE.push({
  label: () => {
    if (scene !== 'level13' || !l13 || l13.busy) return ''; if (l13OnFloor()) return l13.dig ? '[E] もっと強く、押し付ける' : '[E] 床に体を押し付ける';
    const th = l13Thing(); if (th) return L13_THING[th.s.k][0]; const L = l13Look(), hall = level13.kind[level13.I(Math.floor(cam.x), Math.floor(cam.y))] === K13.hall; if (!L) return '';
    if (L.e === E13.door) return level13.map[L.f.i] ? (L.d < .7 ? '[E] 扉を閉める' : '') : hall ? `[E] ${L.f.no} 号室の扉を開ける` : '[E] 扉を開ける';
    if (L.e === E13.elev) return level13.map[L.f.i] ? '' : '[E] エレベーターを呼ぶ'; if (L.e === E13.exit) return hall ? '[E] 非常口のドアを開ける' : '';
    if (hall && L.f && L.d < .9) { if (L.f.k === 'pipe') return '[E] 錆びたパイプを掴む'; if (L.f.k === 'ext') return '[E] 消火器を見る'; if (L.f.k === 'panel') return '[E] 黒い板を調べる'; }
    const q = l13Home(); if (q && !hall && L.f && L.f.q === q && L.d < .9) return q.on ? '[E] 明かりを消す' : '[E] 明かりを点ける';
    return '';
  },
  use: () => {
    const w = level13; if (l13OnFloor()) return l13Dig(); const th = l13Thing(); if (th) return L13_THING[th.s.k][1](th.q); const L = l13Look(); if (!L) return; const f = L.f;
    if (L.e === E13.door) {
      if (!w.map[f.i] && f.q.locked) { noiseHit(.08, 'bandpass', 1500, 5, .2, .004); setTimeout(() => noiseHit(.08, 'bandpass', 1300, 5, .16, .004), 160); return toast(pick(['鍵が掛かっている。', '開かない。……中から、物音はしない。']), 3); }
      if (w.map[f.i] && apBlockedBy(f)) return; w.map[f.i] ^= 1; mpCells([[f.i, w.map[f.i]]]); noiseHit(.06, 'bandpass', 1700, 4, .2, .004); noiseHit(.6, 'bandpass', 380, 5, .08, .15); return;
    }
    if (L.e === E13.elev) { blip(1180, .5, 'sine', .05); setTimeout(() => blip(940, .7, 'sine', .05), 260); w.map[f.i] = 1; mpCells([[f.i, 1]]); return toast('扉が開いた。階数のボタンは、どれも数字が削られている。……乗れば、このマンションではない所へ着くかもしれない。', 6); }
    if (L.e === E13.exit) { noiseHit(.2, 'bandpass', 700, 3, .3, .01); return l13NotYet('LEVEL !', '重いドアを押し開けた瞬間、赤い光と、けたたましい警報が廊下にあふれた。<br>この先（Level !）は……まだ作られていません。', '……ドアは、閉まっている。警報も、聞こえない。', '#a00808'); }
    if (f.k === 'pipe') { noiseHit(.3, 'bandpass', 2100, 6, .16, .01); rustle(); toast('ざらついた錆が、手のひらに食い込む。……離せない。パイプが熱くなり、唸りが近づいてくる。', 4.5); return l13Leave(() => enterLevel3('door'), 2.2); }
    if (f.k === 'ext') return toast('消火器だ。点検の札は、1984 年で止まっている。', 4); if (f.k === 'panel') return toast('黒い板。……何かの画面のようにも見えるが、映っているのは自分とカメラだけだ。', 4.5);
    const q = l13Home(); if (q) { q.on = !q.on; blip(q.on ? 1500 : 1100, .02, 'square', .05); noiseHit(.03, 'highpass', 2500, 1, .1); }
  },
});
const apBlockedBy = f => { const w = level13, y = Math.floor(cam.y), i = w.I(Math.round(cam.x), y); return w.feats[w.FV[i]] === f && Math.abs(cam.x - Math.round(cam.x)) < .24; };   // 戸口に立っているあいだは閉められない

// ---------- 移動 ----------
function l13Leave(fn, sec = 1.6, col = '#000') { l13.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, sec, col); setTimeout(() => { if (scene === 'level13') { animFn = null; fn(); } }, sec * 1000 + 300); }
function l13Go(floor, how, n) { l13Leave(() => { l13Via = n; forcedSeed = level13.base * 1000 + Math.max(1, Math.min(999, floor)); enterLevel13(how); }, .6); }
// エレベーター：行き先は選べない
const L13_LIFT = [[0, 4], [1, 4], [2, 4], [3, 1], [4, 1], [5, 1.5]];
function l13Ride(q) {
  const w = level13; l13.busy = true; state = 'transition'; setPrompt(''); w.map[q.elev.i] = 0;
  let r = Math.random() * L13_LIFT.reduce((s, a) => s + a[1], 0), to = l13.lift; if (to === undefined) for (const [n, p] of L13_LIFT) if ((r -= p) < 0) { to = n; break; }
  let t = 0; const da = (q.s > 0 ? Math.PI : 0) - cam.a, turn = Math.atan2(Math.sin(da), Math.cos(da)), a = cam.a, x0 = cam.x, y0 = cam.y, X = Math.floor(cam.x) + .5, Y = Math.floor(cam.y) + .5;
  animFn = dt => { t += dt; const k = Math.min(1, t / 1.2); cam.x = x0 + (X - x0) * k; cam.y = y0 + (Y - y0) * k; cam.a = a + turn * k * k * (3 - 2 * k) + (t > 1.8 ? Math.sin(t * 31) * .0016 : 0); };
  toast('乗り込むと、扉がひとりでに閉まった。', 3); setTimeout(() => { if (scene === 'level13') { noiseHit(4.5, 'lowpass', 120, 1, .5, .8); toast('動き出した。……上っているのか、下りているのか、分からない。', 4); } }, 2000);
  setTimeout(() => { if (scene === 'level13') fadeTo(1, 1.4); }, 5200);
  setTimeout(() => { if (scene !== 'level13') return; animFn = null; blip(1180, .5, 'sine', .05); L11_TO[to](); const at = scene; setTimeout(() => { if (scene === at) toast('エレベーターの扉が開いた。……さっきまでのマンションではない。振り返ると、扉はもう無かった。', 5.5); }, 2400); }, 6900);
}
// 床へ外れ落ちる：上の階からだと、1 階ずつ、床にぶつかっては突き抜ける
function l13Dig() {
  l13.dig++; thump(0); noiseHit(.2, 'lowpass', 240, 1, .35, .01);
  if (l13.dig < 4) return toast(['', '床に、体重をかける。カーペットが、わずかに沈んだ。', '……腕が、床の中に入った。冷たい。', '体が、半分まで沈んでいる。もう一度押せば、落ちる。'][l13.dig], 3.5);
  l13.busy = true; state = 'transition'; setPrompt(''); vlight.on = false;
  const base = level13.base, top = level13.floorNo; let f = top, v = 0, wait = 0, hits = 0; cam.h = .3; noiseHit(.6, 'bandpass', 600, .8, .3, .1);
  const end = () => {                                        // 最下層の床を、勢いのまま抜ける → Level 14
    animFn = null; fadeTo(1, .35); toast(top > 1 ? `${top} 階ぶんの床を抜けて、最後の床も抜けた。……急に、あたりが静かになった。` : '床を抜けると、急に、あたりが静かになった。', 3);
    setTimeout(() => { if (scene === 'level13') enterLevel14('fell'); }, 1900);
  };
  animFn = dt => {
    if (wait > 0) { wait -= dt; return; } v += dt * 3.4; cam.h -= v * dt; cam.a += dt * .25;
    if (cam.h > .06) return;
    if (f <= 1) return end();
    // 床にぶつかる → 次の階の天井から
    if (hits % 2 === 0) { hits++; thump(0); doGlitch(.18); cam.h = .06; v = 0; wait = Math.max(.12, .55 - hits * .05); return; }
    hits++; f = f > 9 && hits > 10 ? 2 : f - 1; const p = level13.power; level13 = buildLevel13(base * 1000 + f); level13.seed = base * 1000 + f; level13.power = p; world = level13; cam.h = L13.H - .06; v = .3; wait = 0; toast(`${f} 階`, 1);
  };
}
function l13NotYet(name, text, back, col = '#000', after) {
  l13.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, 1.2, col);
  setTimeout(() => {
    if (scene !== 'level13') return; unlockMouse();
    showMsg(`<div>${name}</div><div class="jp">${text}</div><div class="k">PRESS ENTER</div>`, () => { if (scene !== 'level13') return; l13.busy = false; if (after) return after(); cam.h = level13.eye; l13.px = cam.x; l13.py = cam.y; state = 'game'; fadeTo(0, 1.5, col); toast(back, 4.5); });
  }, 1300);
}
