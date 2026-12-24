// ---------- Level 3645η（安らぎの森） ----------
// ・果てのない、完全に平らな森。山が無いのに、小川だけが流れつづける。危険度 1/5、敵はいない（虫も出さない）
// ・昼夜は現実と同じ順に、12 分で 1 日（マルチは時計でそろえる）。星は現実と同じ並び。月だけは、昼も夜も、いつも真上
// ・真上を見る：見上げたまま少し待つか、空き地・ハンモックで寝転ぶ（w.up。描画は js/render/grove.js）
// ・入口：Level -382η の白い部屋の扉、Level 8η の蔓の通路、Level 393η の川の渦
// ・出口：js/world/level3645map.js の N36_EXITS（作った階層へは自動でつながる）
let level3645 = null, l3645 = null;
const L36_CY = 720, L36_SKY = { top: [0, 0, 0], hor: [0, 0, 0], cl: [0, 0, 0] };

function enterLevel3645(how) {
  const seed = levelSeed(), w = buildLevel3645(seed); level3645 = w; world = w; scene = 'level3645'; animFn = null; fxFilter = ''; moveMul = 1;
  const L = l3645 = { how, t: 0, clock: (how === 'dev' ? 10 : how === 'devdusk' ? 17.6 : 21) / 24 * L36_CY, msg: {}, got: {}, walk: 0, wild: 0, next: 240, busy: false, amb: 1, bird: 5, calm: 0, lie: null, upT: 0, step: -1, talk: {}, rip: 0, wet: 0, n: {} };
  w.blockFn = l36Block; w.sky = L36_SKY; setLevelName('LEVEL 3645η'); saveProgress('level3645'); placePlayer(w.spawn); L.px = cam.x; L.py = cam.y; n14Near(w); l36Time(0, true); if (humGain) humGain.gain.setTargetAtTime(0, actx.currentTime, .5);
  state = 'transition'; doGlitch(.2); fadeTo(0, 2.6); setTimeout(() => { if (scene === 'level3645' && l3645 === L && state === 'transition' && !L.busy) state = 'game'; }, 1000);
  const m = { l382: '扉をくぐると、足もとは苔だった。振り返っても、扉は無い。……甘い匂いだけが、少し残っている。', l8n: '蔓を抜けると、森の中の空き地に出た。来た道は、もう葉に閉ざされている。', l393: '渦を抜けると、くるぶしまでの、浅い小川に立っていた。……花びらが 1 枚、流れていく。', l958: '星空が遠ざかると、木の葉の匂いが戻ってきた。……はじめの空き地だ。', rewind: '……テープはここから続いている。月明かりの、静かな森だ。' };
  setTimeout(() => { if (scene === 'level3645' && l3645 === L) toast(m[how] || '静かな森だ。どこかで、小川の音がする。……空気が、とても澄んでいる。', 5.5); }, 1700);
}
const l36Say = (id, s, sec = 5) => { const L = l3645; if (L.msg[id] || (L.quiet || 0) > L.t) return false; L.msg[id] = true; L.quiet = L.t + sec + 2; toast(s, sec); return true; };
const l36X = () => cam.x - N36.M, l36Y = () => cam.y - N36.M, l36K = (x, y) => level3645.kind[n36I(x - N36.M, y - N36.M)], l36D = p => Math.hypot(n14W(l36X() - p.x), n14W(l36Y() - p.y));
function l36Block(x, y) {
  const w = level3645, P = N36.P, bx = n14B(x - N36.M), by = n14B(y - N36.M), cx = l36X(), cy = l36Y();
  for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const b = w.buck.get(((by | 0) + j + P) % P * P + ((bx | 0) + i + P) % P); if (b) for (const [a, c, r] of b) { const e = Math.hypot(n14W(bx - a), n14W(by - c)); if (e < r + .14 && e < Math.hypot(n14W(cx - a), n14W(cy - c))) return true; } }
  return false;
}
function l36Step() {
  const k = l36K(cam.x, cam.y);
  if (k === 4) { noiseHit(.22, 'bandpass', 700 + Math.random() * 400, 1.2, .2, .012); noiseHit(.14, 'lowpass', 260, 1, .16); } else if (k === 3) { noiseHit(.09, 'bandpass', 1500 + Math.random() * 600, 1.4, .12); noiseHit(.1, 'lowpass', 220, 1, .16); } else if (k === 1 || k === 5) { noiseHit(.09, 'bandpass', 820 + Math.random() * 260, 1, .08); noiseHit(.12, 'lowpass', 180, 1, .2); } else if (k === 2) { noiseHit(.12, 'highpass', 1900 + Math.random() * 600, .8, .045, .012); noiseHit(.11, 'lowpass', 190, 1, .17); }
  else { noiseHit(.17, 'highpass', 1500 + Math.random() * 1100, .8, .075, .012); noiseHit(.12, 'lowpass', 200, 1, .18); }
}
// ================= 時刻と空の色 =================
const l36Hour = () => l3645.clock / L36_CY * 24;
function l36Time(dt, now) {
  const L = l3645, w = level3645, S = L36_SKY; L.clock = MP.active ? (Date.now() / 1000 + L36_CY * .8) % L36_CY : (L.clock + dt) % L36_CY; const h = l36Hour(), a = (h - 6) / 12 * Math.PI, el = Math.sin(a) * .86, hz = Math.cos(a), D = S.day = l20Sm(-.12, .3, el), n = S.n = L.night = 1 - l20Sm(-.16, .1, el), wm = S.warm = Math.max(0, 1 - Math.abs(el - .02) / .26), mix = (p, q, k) => p + (q - p) * k, cd = S.cloud = .42 + .4 * Math.sin(L.t * .011 + w.seed % 7) - n * .1;
  { const sl = 1 / Math.hypot(hz, .5, Math.max(.02, el)); S.sx = hz * sl; S.sy = .5 * sl; S.sz = el * sl; } S.sunG = D * (1 - cd * .5); S.moonL = n * (1 - cd * .25); S.lst = (h + 5.9) % 24;
  const set = (o, d, m) => { for (let k = 0; k < 3; k++) o[k] = d[k] * D + m[k] * n; }; set(S.top, [92, 146, 220], [17, 17, 29]); set(S.hor, [186, 208, 226], [43, 41, 50]); set(S.cl, [246, 246, 246], [50, 45, 56]); S.hor[0] += wm * 70; S.hor[1] += wm * 22; S.cl[0] += wm * 40; S.cl[1] += wm * 8;
  S.leaf = .16 + D * .98 + wm * .1; S.lr = 1 + wm * .22; S.lg = 1 - wm * .06; S.lb = 1 + n * .5 - wm * .2; S.bark = .13 + D * .62; S.card = .27 + D * .6 + wm * .16; S.gr = 1 + wm * .2 - n * .1; S.gg = 1 - wm * .04 + n * .02; S.gb = 1 - wm * .16 + n * .42; S.sun = D * 1.04 + n * .66 + wm * .24; S.shade = D * .52 + n * .2 + wm * .1;
  S.shx = -S.sx / Math.max(.28, S.sz) * 5 * D; S.shy = -S.sy / Math.max(.28, S.sz) * 5 * D; if (D > 0) { S.shx = -S.shx; S.shy = -S.shy; }
  const mist = l20Sm(4.2, 5.6, h) * (1 - l20Sm(6.4, 8.4, h)); w.fogK = .03 + mist * .05; const df = [150, 172, 138], nf = [38, 42, 50]; for (let k = 0; k < 3; k++) w.fog[k] = (df[k] * D + nf[k] * n + [70, 34, 6][k] * wm * .8) * (1 + mist * .1); lightLevel = 1 - .72 * n;
  const st = Math.round(n * 12); if (now || st !== L.step) { L.step = st; for (const b of w.all) { b.L = undefined; if (b.night) b.emit = .15 + n * .85; } }
  // 霧の色は lightLevel で一度暗くなるので、そのぶん戻しておく
  const fl = Math.min(1, lightLevel * 1.05); for (let k = 0; k < 3; k++) w.fog[k] = Math.min(255, w.fog[k] / fl);
}
// ================= 毎フレーム =================
function updateLevel3645(dt) {
  const L = l3645, w = level3645; if (!L || !w) return; L.t += dt; w.t = L.t; l36Time(dt); l36Beasts(dt); l36Up(dt); if (state !== 'game') return;
  const P = N36.P, M = N36.M; let ox = 0, oy = 0; if (cam.x < M) ox = P; else if (cam.x >= M + P) ox = -P; if (cam.y < M) oy = P; else if (cam.y >= M + P) oy = -P; if (ox || oy) { cam.x += ox; cam.y += oy; L.px += ox; L.py += oy; n14Near(w); }
  const x = cam.x, y = cam.y, moved = Math.hypot(x - L.px, y - L.py), k = l36K(x, y); L.walk += moved; if (Math.hypot(x - w.nx, y - w.ny) > 1.5) n14Near(w);
  if (L.lie) { moveMul = 0; const to = L.lie.hm ? .42 : .2; cam.h += (to - cam.h) * (1 - Math.exp(-dt * 3)); if (keys.KeyW || keys.ArrowUp || keys.KeyS || keys.ArrowDown) L.gup = (L.gup || 0) + dt; else L.gup = 0; if (L.gup > .5) l36Rise(); }
  else { moveMul = k === 4 ? .72 : 1; cam.h += (w.eye - (k === 4 ? .07 : 0) - cam.h) * (1 - Math.exp(-dt * 8)); }
  // ---- 心が落ち着く：止まっている・水のそば・寝転んでいると早い ----
  const near = w.stream(l36X(), l36Y())[0]; L.calm += dt * (L.lie ? 4 : moved < dt * .1 ? 2 : 1) * (near < 2 ? 1.5 : 1);
  if (L.calm > 60) l36Say('calm1', '気がつくと、肩の力が抜けていた。……息が、深く吸える。', 5); if (L.calm > 260) l36Say('calm2', 'ここに来るまでに見たものを、思い出しても、もう胸がざわつかない。', 5.5); if (L.calm > 700) l36Say('calm3', '……もう少しだけ、ここにいてもいい気がする。', 5);
  // ---- 気づくこと ----
  if (near < 1.2 && l36Say('stream', '細い小川だ。地面はどこまでも平らなのに、水は止まらずに流れている。', 5.5)) L.wet = 1; if (k === 4) l36Say('wade', 'くるぶしまでの、冷たい水だ。', 3); if (L.walk > 70) l36Say('flat', 'いくら歩いても、坂も、丘も無い。木の間から、山が見えることも無い。', 5.5);
  if (w.up > .9 && Math.abs(L.night - .5) > .4) { if (L.night > .5) { l36Say('moon', '月が、まっすぐ真上にある。', 4.5); if (L.t > 90 && L.msg.moon) l36Say('moon2', '星は、知っている並びのまま、ゆっくり動いていく。……月だけが、動かない。', 6); } else l36Say('daymoon', '昼の空にも、うすい月が出ている。やはり、真上だ。', 5); }
  if (L.night > .7 && L.walk > 12) l36Say('light', '木の葉のすき間の真下だけ、地面が白く光っている。……影が、足もとに小さく集まる。', 5.5);
  if (w.petal.some(q => l36D(q) < 6)) l36Say('petal', '小川に、桜の花びらが浮いている。……この森に、桜の木は、一本も無いのに。', 5.5);
  if (l36D(w.town) < 12) l36Say('town', '煙の匂いがする。……丸太の家だ。人が、暮らしている。', 5); if (l36D(w.camp) < 8) l36Say('camp', '川べりに、天幕が二つ。誰かが、のんびり過ごしているようだ。', 5); for (const o of w.odd) if (l36D(o) < 6) l36Say(o.k, { vend: '木の間に、灯りの点いた自動販売機がある。……電線は、どこにもつながっていない。', phone: '森の真ん中に、公衆電話が立っている。受話器の向こうから、街の音が漏れている。', bus: 'バス停だ。道も無いのに。……「市街地方面」と書いてある。' }[o.k], 5.5);
  // ---- 道の無い所を、さまよい続ける ----
  if (w.clear[(n14B(l36Y()) * 2 | 0) * P * 2 + (n14B(l36X()) * 2 | 0)] > .3) { L.wild += moved; if (L.wild > L.next) { L.next += 60; if (Math.random() < .4) return l36Out('far'); } }
  L.px = cam.x; L.py = cam.y; l36Sound(dt, near); if (scene === 'level3645' && l3645 === L && !L.busy) setPrompt(L.lie ? '[E] 起き上がる' : useLabel());
}
// 見上げられる上限まで来て、なお見上げていると、顔が真上を向く。寝転んでいる間も同じ
function l36Up(dt) { const L = l3645, w = level3645, roof = w.meshes.some(m => m.r > 1.6 && Math.hypot(m.x - cam.x, m.y - cam.y) < 1.5), on = !!L.lie && cam.pitch > -PH * .12 || cam.pitch > PH * .44 && !roof; L.upT = on ? L.upT + dt : 0; const to = L.upT > (L.lie ? .3 : .5) ? 1 : 0, u = w.up; if (L.lie) w.lying = true; else if (!u) w.lying = false; if (u > 0 && w.boxes.length) w.boxes = [];   // 真上を見ている間は、歩いて一覧が作り直されても箱を描かない
  if (u === to) return; w.up = to ? Math.min(1, u + dt * .62) : Math.max(0, u - dt * 1.7); if (w.up === 0) n14Near(w); }
function l36Rise() { const L = l3645; if (!L.lie) return; L.lie = null; L.gup = 0; cam.pitch = Math.min(cam.pitch, 0); rustle(); }

// ================= 動物と、流れる葉 =================
function l36Beasts(dt) {
  const L = l3645, w = level3645, cx = l36X(), cy = l36Y();
  for (const b of w.beasts) {
    const dx = n14W(b.x - cx), dy = n14W(b.y - cy), d = Math.hypot(dx, dy); if (d > 40) continue; b.t -= dt; const shy = L.lie || L.calm > 300 ? 1.6 : b.k === 'hare' ? 3.2 : 4.4;
    if (d < shy && !(b.mode === 'run' && b.v > 1.5) && state === 'game') { b.mode = 'run'; b.v = 2.6; b.t = 1.6 + Math.random(); b.a = Math.atan2(dy, dx) + (Math.random() - .5) * .8; rustle(); if (b.k === 'deer') l36Say('deer', '鹿だ。こちらを見て、木の奥へ跳ねていった。', 4); }
    if (b.t < 0) { if (b.mode !== 'run' && Math.random() < .4) { b.mode = 'run'; b.v = .45; b.a = Math.random() * 6.28; b.t = 1.5 + Math.random() * 2; } else { b.mode = Math.random() < .6 ? 'eat' : 'stand'; b.v = 0; b.t = 3 + Math.random() * 8; } }
    if (b.mode === 'run') { const x = b.x + Math.cos(b.a) * b.v * dt, y = b.y + Math.sin(b.a) * b.v * dt, q = w.clear[(n14B(y) * 2 | 0) * N36.P * 2 + (n14B(x) * 2 | 0)]; if (q < -.4) { b.a += 2; b.t = Math.min(b.t, .6); } else { b.x = n14B(x); b.y = n14B(y); } b.ph += dt * (2 + b.v * 3); b.z = b.k === 'hare' || b.v > 1.5 ? Math.abs(Math.sin(b.ph * 1.57)) * .06 : 0; }
  }
  for (const c of w.floats) { c.x = n14B(c.x + dt * .34); c.y = c.s ? w.r1(c.x) : w.r2(c.x); }
  const f = L.boat; if (f) { f.x = n14B(f.x + dt * .4); f.y = f.s ? w.r1(f.x) : w.r2(f.x); if ((f.age += dt) > 40) { w.floats.splice(w.floats.indexOf(f), 1); w.cards.splice(w.cards.indexOf(f), 1); L.boat = null; n14Near(w); } }
}
function l36Sound(dt, near) {
  const L = l3645, w = level3645, on = f => () => { if (scene === 'level3645') f(); };
  if ((L.amb -= dt) < 0) { L.amb = 4 + Math.random() * 3; noiseHit(4.8, 'lowpass', 420, .6, .034, 1.9); noiseHit(3.4, 'highpass', 2400, .5, .008 + Math.random() * .012, 1.5); }
  if (near < 9 && (L.rip -= dt) < 0) { L.rip = .55 + Math.random() * .5; const v = (1 - near / 9) ** 1.6; noiseHit(1.3, 'bandpass', 620 + Math.random() * 500, .9, .07 * v, .35); if (Math.random() < .5) blip(620 + Math.random() * 700, .07, 'sine', .012 * v); }
  for (const f of w.fires) if (l36D(f) < 6 && Math.random() < dt * 5) noiseHit(.04, 'highpass', 2200 + Math.random() * 2000, 2, .04);
  if ((L.bird -= dt) < 0) { L.bird = 8 + Math.random() * 13; if (L.night > .6) { L.bird += 8; [0, 520, 780].forEach((t, i) => setTimeout(on(() => blip(318 - i * 10, i === 1 ? .16 : .5, 'sine', .018)), t)); } else if (L.night < .3) { if (Math.random() < .35) { blip(1180, .85, 'sine', .012); [[900, 1750], [1010, 2300], [1120, 1500]].forEach(([t, f]) => setTimeout(on(() => blip(f, .11, 'sine', .016)), t)); } else for (let k = 0, n = 3 + (Math.random() * 4 | 0), f = 2100 + Math.random() * 900; k < n; k++) setTimeout(on(() => blip(f + (k & 1 ? 260 : 0) - k * 30, .07, 'sine', .011)), k * 130); } }
}

// ================= 出口 =================
function l36Out(id, back, sec = 1.6) {
  const L = l3645, w = level3645, E = N36_EXITS[id]; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, sec); toast(E.x, 4.5);
  setTimeout(() => {
    if (scene !== 'level3645' || l3645 !== L) return; animFn = null; moveMul = 1; fxFilter = ''; lightLevel = 1; if (l20Go(E.to, 'l3645')) return;
    unlockMouse(); showMsg(`<div>${l20Name(E.to)}</div><div class="jp">${E.x}<br>この先（${E.to}）は……まだ作られていません。</div><div class="k">PRESS ENTER</div>`, () => { if (scene !== 'level3645' || l3645 !== L) return; placePlayer(back || w.spawn); L.px = cam.x; L.py = cam.y; n14Near(w); L.busy = false; L.wild = 0; L.next = 240; l36Time(0, true); state = 'game'; fadeTo(0, 1.8); toast(back ? '……気がつくと、土の上に座っていた。体のどこにも、痛みは無い。' : '……気がつくと、はじめの空き地に立っていた。', 4.5); });
  }, sec * 1000 + 900);
}

// ================= 触れるもの =================
const l36Bag = () => `（水 ${l110s.bagW}・食べ物 ${l110s.bagF}）`, l36Take = (k, L, fn, empty) => { if (L.got[k] && L.t - L.got[k] < 300) return toast(empty, 3.5); L.got[k] = L.t || .01; rustle(); fn(); l110Save(); };
const L36_LB = { bed: '寝台に横になる', note: '机の上の日記を読む', shelf: '棚を見る', tool: '壁の道具を見る', fire: 'たき火にあたる', pot: '鍋をのぞく', well: '井戸の水をくむ', veg: '畑を手伝う', wood: '薪を見る', tent: '天幕をのぞく', tripod: '三脚のカメラをのぞく', sakura: '花びらの浮く流れに、手を入れる' };
SPRITE_LABEL.l36obj = s => { const L = l3645; if (!L || L.busy) return ''; if (L.lie) return '[E] 起き上がる'; return '[E] ' + (s.o === 'lie' ? s.hm ? 'ハンモックに寝転ぶ' : '苔の上に寝転ぶ' : s.o === 'odd' ? { vend: '自動販売機に寄りかかる', phone: '公衆電話に入る', bus: 'バス停の椅子に座る' }[s.k] : L36_LB[s.o]); };
async function l36Rest(text) {
  const L = l3645; if (state === 'talk') return; talkOpen(); L.busy = true; const nt = l36Hour() > 17 || l36Hour() < 5, k = await ask([nt ? '朝まで眠る' : '夜まで休む', 'やめる'], '', text); if (l3645 !== L || scene !== 'level3645') return; if (TALK.on) talkClose(); L.busy = false; if (k) return;
  L.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, 1.4); setTimeout(() => { if (scene !== 'level3645' || l3645 !== L) return; if (!MP.active) L.clock = (nt ? 6.6 : 20.5) / 24 * L36_CY; L.calm += 120; l36Time(0, true); L.busy = false; state = 'game'; fadeTo(0, 2); toast(MP.active ? '少しだけ眠った。……夢は、見なかった。' : nt ? '鳥の声で、目が覚めた。……こんなに深く眠ったのは、いつぶりだろう。' : '目を開けると、窓の外が青くなっていた。月は、同じ所にある。', 5.5); }, 2000);
}
const L36_DO = {
  sakura: s => { noiseHit(.5, 'bandpass', 700, 1, .16, .05); l36Out('sakura', { x: s.x, y: s.y - 1.1, a: -Math.PI / 2 }, 1.5); },
  bed: () => l36Rest('藁の寝床に、織った布が掛けてある。「旅の人は、いつでも使っていい」と札がある。'), tent: () => l36Rest('毛布が一枚、空いている。「どうぞ」と、紙が置いてある。'),
  lie: (s, L) => { L.lie = s; L.upT = 0; cam.x = s.x; cam.y = s.y; L.px = cam.x; L.py = cam.y; cam.pitch = 0; rustle(); l36Say('lie', s.hm ? '布が、ゆっくり揺れる。……頭の上に、葉と空だけがある。' : '苔は、思ったより乾いていて、やわらかい。', 4.5); },
  note: (s, L) => { const a = ['「1 日目。敵がいない。食べられる物がある。水も飲める。……本当に、ここはバックルームなのか。」', '「30 日目。月の高さを測るのをやめた。何度測っても、真上だ。どこから見ても、真上だ。」', '「112 日目。小川を三日、上流へたどった。源は無かった。少しも登っていないのに、水は流れてくる。」', '「200 日目。休みに来た人が、帰りたくないと言って泣いた。私は、薪を割って待った。」', '「340 日目。自動販売機に寄りかかった人が、消えた。ここにあるはずのない物には、寄りかからないこと。急ぐ人は、別だが。」']; toast(a[(L.n.note = (L.n.note || 0) + 1) - 1 - ((L.n.note - 1) / 5 | 0) * 5], 7); },
  shelf: (s, L) => l36Take('shelf', L, () => { l110s.bagF += 2; l110s.bagW++; toast(`干した果物と、木の実のパン。「持っていって」と書いてある。${l36Bag()}`, 4.5); }, '棚は、もう十分にもらった。'), tool: () => toast('斧、のこぎり、釣り竿、編みかけの籠。どれも手作りで、よく手入れされている。', 4.5),
  fire: () => toast('火は小さく、静かに燃えている。……手のひらが、あたたかい。', 4), wood: () => toast('きれいに割られた薪だ。「倒れた木だけを使う」と、彫ってある。', 4),
  pot: (s, L) => l36Take('pot', L, () => { gulp(); L.calm += 60; toast('豆と茸の煮込みを、一杯もらった。……体の芯まで、あたたまる。', 4.5); }, 'まだ、お腹はいっぱいだ。'), well: (s, L) => { gulp(); l110s.bagW = Math.max(l110s.bagW, 5); l110Save(); toast(`冷たくて、何の味もしない。ただの、おいしい水だ。瓶にも詰めた。${l36Bag()}`, 4.5); },
  veg: (s, L) => l36Take('veg', L, () => { l110s.bagF += 2; L.calm += 80; for (let k = 0; k < 4; k++) setTimeout(() => { if (scene === 'level3645') noiseHit(.16, 'bandpass', 700, 1, .12, .03); }, k * 420); toast(`草を抜いて、水をやった。お礼に、赤い実をもらった。${l36Bag()}`, 5); }, '今日の仕事は、もう終わっている。'),
  tripod: (s, L) => { L.n.tri = (L.n.tri || 0) + 1; noiseHit(.03, 'highpass', 3000, 1, .2); toast(L.night > .5 ? ['カメラは、真上を向いている。葉のすき間に、丸い月がぴったり収まっている。', '三時間前に撮った写真も、同じ構図だ。……月の位置が、少しも変わっていない。'][Math.min(1, L.n.tri - 1)] : '真上を向いたカメラだ。昼の空に、うすい月が写っている。', 5.5); },
  odd: (s, L) => {
    if (!L.n['o' + s.k]) { L.n['o' + s.k] = 1; noiseHit(.5, 'lowpass', 140, 1, .16, .1); doGlitch(.2); return toast({ vend: '手をつくと、鉄の板が、水面のように揺れた。……もう一度触れたら、抜け落ちそうだ。', phone: '扉を開けると、床の下から、街のざわめきが聞こえた。……踏み込めば、落ちる気がする。', bus: '椅子の座面が、一瞬だけ透けた。……ちゃんと座れば、落ちてしまいそうだ。' }[s.k], 5); }
    const h0 = cam.h, a = Math.atan2(cam.y - s.y, cam.x - s.x); let t = 0; state = 'transition'; staticBurst(.4, .12); doGlitch(.6); animFn = dt => { if (scene !== 'level3645' || l3645 !== L) { animFn = null; return; } t += dt; cam.h = Math.max(.03, h0 - t * t * .9); if (t > 1.2) animFn = null; }; l36Out('city', { x: s.x + Math.cos(a) * 1.3, y: s.y + Math.sin(a) * 1.3, a: a + Math.PI }, 1.1); },
};
SPRITE_USE.l36obj = s => { const L = l3645; if (!L || L.busy) return; if (L.lie) return l36Rise(); L36_DO[s.o]?.(s, L); };
FLOOR_USE.push({ label: () => { const L = l3645; if (scene !== 'level3645' || !L || L.busy) return ''; if (L.lie) return '[E] 起き上がる'; return [.4, .7, 1].some(d => l36K(cam.x + Math.cos(cam.a) * d, cam.y + Math.sin(cam.a) * d) === 4) ? L.boat ? '[E] 小川の水を飲む' : '[E] 葉を拾って、流してみる' : ''; }, use: () => {
  const L = l3645, w = level3645; if (L.lie) return l36Rise(); if (L.boat) { gulp(); return toast('手ですくって飲んだ。冷たくて、澄んでいる。', 3); }
  const x = n14B(l36X()), y = l36Y(), s = Math.abs(n14W(y - w.r1(x))) < Math.abs(n14W(y - w.r2(x))), c = L.boat = { x, y: s ? w.r1(x) : w.r2(x), z: .005, h: .06, w: .16, t: N36T.float, k: 1.6, far: 20, move: true, s, age: 0, f: false }; w.cards.push(c); w.floats.push(c); n14Near(w); noiseHit(.2, 'bandpass', 900, 1.2, .1); toast('葉は、平らな地面の上を、すうっと流れていった。……押すものは、何も無いのに。', 5.5);
} });

// ================= 住人と、休みに来た人 =================
const L36_WHO = { elder: '入植者', cook: '炊事の人', farm: '畑の人', rest: '休暇の人', photo: '月を撮る人' };
SPRITE_LABEL.l36talk = () => l3645 && !l3645.busy && !l3645.lie ? '[E] 話しかける' : '';
SPRITE_USE.l36talk = async s => {
  const L = l3645, w = level3645, r = s.role, N = L36_WHO[r]; if (L.busy || state === 'talk') return; talkOpen(); L.busy = true; const c = L.talk[r] = (L.talk[r] || 0) + 1, ok = () => l3645 === L && scene === 'level3645' && TALK.on;
  const way = p => { const a = Math.atan2(n14W(p.y - l36Y()), n14W(p.x - l36X())), d = Math.hypot(n14W(p.y - l36Y()), n14W(p.x - l36X())) * 3; return `${['東', '南東', '南', '南西', '西', '北西', '北', '北東'][Math.round(a / (Math.PI / 4) + 8) % 8]}へ ${Math.round(d / 10) * 10} メートルくらい`; };
  if (r === 'elder') {
    if (c === 1) await say(N, 'やあ、旅の人。座りなさい。ここには、怖いものはいないよ。\n……長くいるうちに、数えるのをやめてしまったがね。');
    while (ok()) { const k = await ask(['月のこと', '小川のこと', 'ここから出たい', 'もう行く'], N, '何か、聞きたいことはあるかい。'); if (!ok()) return; if (k === 3) break;
      if (k === 0) await say(N, 'いつ見ても、真上だ。歩いても、朝になっても。\n星は故郷と同じに回るのに、月だけは、本当はどこにあるのか、誰も知らない。'); if (k === 1) await say(N, 'この森には、山が無い。どこまでも平らだ。\nそれなのに水は流れてくる。……理由は分からないが、ありがたく使っているよ。');
      if (k === 2) { const o = [...w.odd].sort((a, b) => l36D(a) - l36D(b))[0]; await say(N, `森の奥に、街にあるような物が、ぽつんと立っている。\n近いのは、${way(o)}。……それに身を預けると、下へ抜け落ちるそうだ。`); if (ok()) await say(N, '道の無い所を、ずっとさまよって、別の場所へ着いた人もいる。\nどちらも、戻ってきた人には会っていないがね。'); } }
  } else if (r === 'cook') { await say(N, c === 1 ? 'いらっしゃい。煮込みができてるよ。\n遠慮しないで、鍋からよそっていきな。' : 'また来たね。おかわりは、いつでもあるよ。'); if (ok()) await say(N, `川べりに、休みに来ている人たちがいるよ。${way(w.camp)}だ。\n時々、ここへ野菜を買いに来る。`); }
  else if (r === 'farm') await say(N, c % 2 ? '土がいいんだ。空気も、水もきれいだからね。\n……日照りも、嵐も、ここでは一度も見ていない。' : '鹿が、たまに柵の外から見ているよ。\n大きな声を出さなければ、逃げないさ。');
  else if (r === 'rest') { await say(N, c === 1 ? 'あ、こんばんは。……いや、こんにちは、かな。\n時計は、置いてきたんです。' : 'まだ、帰る日を決めていないんです。'); if (ok()) await say(N, 'ハンモック、空いてますよ。寝転んで、真上を見てみてください。\n……それだけで、来たかいがありますから。'); }
  else { await say(N, L.night > .5 ? 'しっ……いや、いいんだ。月は逃げないからね。\nここの月は、本当に逃げないんだ。' : '昼の月も、撮っているんだ。うすいけれど、ちゃんと真上にいる。'); if (ok()) await say(N, '葉のすき間が、ちょうど頭の上に来る場所を探すんだ。\nいちばんいいのは、' + way(w.glade) + 'の空き地だよ。'); }
  if (l3645 !== L || scene !== 'level3645') return; if (TALK.on) { L.busy = false; talkClose(); } L.px = cam.x; L.py = cam.y;
};
