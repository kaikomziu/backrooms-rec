// ---------- Level ZH 338（造异商场：奇妙なショッピングモール） ----------
// ・売場と白い駅は危険度 3/5、壊れた部屋は 4/5。売場には、いつも凍えるような風が吹いている
//   体温（l338.warm）が 0 になると、テープは途切れる。日用品区の防寒着を着ると冷えにくい。歴史区の長椅子で休むと戻る
// ・エスカレーターで上ると、商品が減って暖かくなる。下りると、寒く、暗く、荒れていく（-2〜2 階）
// ・食品区の食品は持ち帰れる（鞄 l110s と共用）。日用品は、この階層を出ると消える。試食の台の食べ物には毒がある
// ・歴史区は安全だが、撮影できない（映像が乱れる）。化学区は封鎖されている
// ・暗い階と白い駅の左側には、笑顔だけのものが 1 つずついる。近づかず、ライトを向けず、走らなければ動かない。手の長い影は、近づくと消える
//   ※作者の希望で、虫と、四本足で這うものは出さない
// ・壊れた部屋へは、売場を歩き回っていると突然迷い込む。壁に半分埋まったカートを押し込んでも入れる
// ・入口：Level 14 のショッピングモール（ほかは、Level ZH 337・ZH 336＝どれも未作成 ／ Level 28 のカビの生えたパン）
// ・出口（Level 28 のほかは未作成。元の場所へ戻る）：白い駅を歩き続ける → Level ZH 336 ／ 通気口 → Level 28 ／ 水につかった通気口 → Level 17 ／ 暗い所で外れ落ちる → Level ZH -337
let level338 = null, l338 = null;
const ZH_ZONE = ['broken', 'station', 'beds', 'out', 'up', 'down', 'stair'];

function enterLevel338(how) {
  const seed = levelSeed(), keep = l338 && scene === 'level338' && ZH_ZONE.includes(how) ? l338 : null; let L = keep;
  if (!L) L = { msg: {}, t: 0, warm: 1, coat: false, sick: 0, hp: 1, fl: 0, walk: 0, next: 150 + Math.random() * 90, push: 0, evT: 9, chase: 0, stair: 0, far: 0, rec: false, warned: 0, busy: false, dead: false };
  if (how === 'up') L.fl = Math.min(2, L.fl + 1); if (how === 'down') L.fl = Math.max(-2, L.fl - 1);
  L.zone = how === 'broken' || how === 'station' || how === 'beds' ? how : how === 'stair' ? 'station' : 'mall';
  const w = L.zone === 'broken' ? buildZhBroken(seed) : L.zone === 'station' ? buildZhStation(seed) : L.zone === 'beds' ? buildZhBeds(seed) : buildZhMall(seed, L.fl);
  w.seed = seed; level338 = w; world = w; l338 = L; scene = 'level338';
  animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1; L.push = 0; L.chase = 0; L.busy = false; L.far = 0; L.zt = 0;
  setLevelName('LEVEL ZH 338'); saveProgress('level338');
  placePlayer(how === 'up' ? w.spawnUp : how === 'down' ? w.spawnDn : how === 'stair' ? w.spawnUp(L.stair) : w.spawn); L.px = cam.x; L.py = cam.y; L.x0 = cam.x;
  zhAudio(); zhRec(false);
  if (humGain) humGain.gain.setTargetAtTime(L.zone === 'mall' && L.fl > -2 ? .02 : .006, actx.currentTime, .4);
  state = 'transition'; doGlitch(how === 'broken' ? 1 : .35); fadeTo(0, how === 'broken' ? .8 : 2);
  setTimeout(() => { if (scene === 'level338' && l338 === L && state === 'transition' && !L.busy) state = 'game'; }, 900);
  const msg = { keep: '目が覚めると、寒い売場の床だった。口の中に、土の味が残っている。……雷の音は、もう聞こえない。', rewind: '……テープはここから続いている。がらんとした、寒い売場だ。', broken: '……今、確かに売場にいたはずだ。棚と、駅の壁が、混ざり合っている。', station: '白い駅だ。……線路には、電車の来る気配が無い。左は、何も見えないほど暗い。', beds: '階段の下は、暗い緑色のベッドで埋めつくされていた。', out: '壁の裂け目を抜けると、売場に戻っていた。', stair: '階段を上がると、また、白いホームだった。',
    up: ['', '一つ上の階だ。商品が少ない。……少し、暖かい。', '棚は、ほとんど空だ。暖かいが、天井が、やけに高く感じる。'][L.fl] || '一つ上の階へ戻った。', down: { '-1': '一つ下の階だ。息が白い。……明かりが、あちこち切れている。', '-2': '凍えるほど寒い。ほとんど真っ暗だ。……棚の奥で、何かが光った気がする。' }[L.fl] || '一つ下の階へ戻った。' }[how] || '自動ドアが、背中で閉まった。……誰もいない売場に、冷たい風が吹いている。';
  setTimeout(() => { if (scene === 'level338' && l338 === L && L.zone === w.zone) toast(msg, 5.5); }, 1500);
}
function zhSay(id, s, sec = 5) { if (!l338 || l338.msg[id]) return false; l338.msg[id] = true; toast(s, sec); return true; }
// 歴史区では、録画の表示が消える
function zhRec(off) { if (!l338 || l338.rec === off) return; l338.rec = off; $('recInd').innerHTML = off ? '&#10005; 記録できません' : '<span class="dot blink">&#9679;</span> REC'; if (off) doGlitch(.5); }

// ---------- 音：いつも吹いている風と、冷蔵庫のうなり ----------
let zhSnd = null;
function zhAudio() {
  if (!actx || zhSnd) return;
  const loop = (type, freq, q) => { const s = actx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const f = actx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = actx.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(bus); s.start(0, Math.random()); return { f, g }; };
  zhSnd = { wind: loop('bandpass', 480, .7), low: loop('lowpass', 120, 1) };
}
function zhQuiet() { if (l338) zhRec(false); if (zhSnd) for (const k in zhSnd) zhSnd[k].g.gain.setTargetAtTime(0, actx.currentTime, .3); }
function zhStep() { noiseHit(.06, 'lowpass', l338 && l338.zone === 'station' ? 640 : 460, 1, .32); noiseHit(.05, 'bandpass', 2700 + Math.random() * 600, 2, .05, .002); }

// ---------- 毎フレーム ----------
function updateLevel338(dt) {
  if (!l338) return;
  const w = level338, L = l338, t = L.t += dt; L.zt += dt;
  const mall = L.zone === 'mall', cx = Math.floor(cam.x), cy = Math.floor(cam.y), hist = mall && w.hist(cx, cy), cold = 1 - L.warm;
  // 風：掛け布が揺れる
  for (const s of w.sway) { const a = (Math.sin(t * 1.3 + s.ph) * .5 + Math.sin(t * 3.1 + s.ph * 2) * .25 + .5) * .09; s.q.forEach((q, i) => { for (let k = 0; k < 4; k++) q.P[k * 3 + 1] = s.base[i][k * 3 + 1] + (1 - s.base[i][k * 3 + 2]) / .3 * a; }); }
  for (const s of w.floats) { const a = Math.sin(t * .8 + s.ph) * .05; s.q.forEach((q, i) => { for (let k = 0; k < 4; k++) q.P[k * 3 + 2] = s.base[i][k * 3 + 2] + a; }); }
  if (zhSnd) { const n = actx.currentTime, v = hist ? .012 : mall ? [.2, .15, .1, .07, .04][L.fl + 2] : L.zone === 'station' ? .05 : .03; zhSnd.wind.g.gain.setTargetAtTime(v * (1 + .5 * Math.sin(t * .6) + .2 * Math.sin(t * 1.9)), n, .4); zhSnd.wind.f.frequency.setTargetAtTime(420 + 160 * Math.sin(t * .37), n, .5); zhSnd.low.g.gain.setTargetAtTime(mall ? .09 : .05, n, .5); }
  if (state === 'game' || state === 'transition') zhRec(hist);
  const sick = L.sick = Math.max(0, L.sick - dt / 45), c2 = Math.max(0, cold - .35) / .65;
  fxFilter = hist ? `grayscale(.75) sepia(.35) contrast(${(1.12 + Math.sin(t * 9) * .05).toFixed(2)}) blur(.6px)` : sick > .02 || c2 > .02 ? `hue-rotate(${(Math.sin(t * .9) * 70 * sick + c2 * 14).toFixed(0)}deg) saturate(${(1 - c2 * .6 + sick * .8).toFixed(2)}) blur(${(sick * 1.3 + c2 * .7).toFixed(2)}px)` : '';
  if (state !== 'game') return;

  const moved = Math.hypot(cam.x - L.px, cam.y - L.py), run = keys.ShiftLeft || keys.ShiftRight || touchMove.run; L.px = cam.x; L.py = cam.y;
  // ---- 体温 ----
  let r = hist ? 1 / 40 : mall ? [-1 / 95, -1 / 160, -1 / 280, -1 / 600, 1 / 120][L.fl + 2] : L.zone === 'broken' ? -1 / 220 : -1 / 400;
  if (r < 0 && L.coat) r *= .25; if (cheat.god) r = 1; L.warm = Math.max(0, Math.min(1, L.warm + r * dt));
  const W3 = [[.65, '寒い。……指先の感覚が、なくなってきた。暖かい服か、風の来ない場所を探さないと。'], [.38, '震えが止まらない。歴史区なら、風が弱いはずだ。上の階は、もっと暖かい。'], [.15, '……もう、寒くない。眠い。少しだけ、座りたい。']];
  if (L.warned < 3 && L.warm < W3[L.warned][0]) { toast(W3[L.warned][1], 5.5); L.warned++; } while (L.warned > 0 && L.warm > W3[L.warned - 1][0] + .12) L.warned--;
  if (L.warm <= 0) return zhDead('cold');
  moveMul = 1 - c2 * .35 - sick * .3; if (sick > 0) cam.a += Math.sin(t * 1.2) * sick * dt * .4;
  if ((L.evT -= dt) < 0) { L.evT = 9 + Math.random() * 16; const q = Math.random(); if (mall && q < .35) { blip(880, .5, 'sine', .02); setTimeout(() => blip(660, .8, 'sine', .02), 420); } else if (q < .7) noiseHit(.9, 'bandpass', 300, 8, .1, .3); else { noiseHit(.07, 'bandpass', 1900, 6, .16, .003); } }
  if (zhSmile(w, dt, run, moved)) return;
  if (w.long && !w.long.hidden) { const d = Math.hypot(w.long.x - cam.x, w.long.y - cam.y); if (d < 11 && inView(w.long.x, w.long.y, 11, .7)) zhSay('long', '……棚のあいだに、誰か立っている。腕が、膝の下まである。', 4.5); if (d < 5.5) { w.long.hidden = true; staticBurst(.3, .2); doGlitch(.3); } }
  // ---- 気づき ----
  if (mall) {
    if (cam.y > 40) zhSay('food', 'どの棚も、商品でいっぱいだ。……見たことのある物も、読めない物もある。', 4.5); else if (cam.y < 24) zhSay('daily', '日用品の売場だ。洗剤、紙、服。……ここの物は、持ち出せないと書いてある。', 4.5);
    if (hist && L.zt > 1) zhSay('hist', '歴史区だ。薄暗いが、風が弱くて暖かい。……カメラが、うまく映らない。ここは、記録できない場所らしい。', 6);
    if (Math.hypot(w.half[0] + .5 - cam.x, w.half[1] + .5 - cam.y) < 4) zhSay('half', '買い物カートが、壁に半分めり込んでいる。……壁が、水面のように波打って見える。', 5);
    // 歩き回っていると、突然、壊れた部屋にいる
    if (moved < 1 && !hist) L.walk += moved; if (L.walk > L.next) { L.walk = 0; L.next = 220 + Math.random() * 160; return zhMove('broken', .12, '#fff'); }
  } else if (L.zone === 'broken') {
    if (L.zt > 5) zhSay('bk', 'カートも、箱も、宙に浮いている。……見るたびに、部屋の形が違う気がする。', 5);
    if (L.zt > 75) return zhMove('broken', .1, '#fff');
  } else if (L.zone === 'station') {
    const d = Math.abs(cam.x - ZH.MID); if (cam.x < ZH.MID - 14) zhSay('left', '何も見えない。……足音だけが、遠くまで響いていく。', 4.5); if (d > 34) zhSay('endless', 'どこまで歩いても、同じ白い壁だ。……世界に、自分しかいない気がする。', 5);
    if (d > ZH.END) { toast('同じ柱を、何本数えただろう。気がつくと、白い壁も、線路も、無くなっていた。', 3.5); return zhTo336(1.6); }
  }
  // ---- 暗い所の壁に、体を押しつけ続けると外れ落ちる ----
  const F = facingCell(.55), fwd = keys.KeyW || keys.ArrowUp || touchMove.y > .3;
  if (F && F.t === T_WALL && fwd && moved < .004 && sampleL(w, w.lmap, cam.x, cam.y) < .17) { L.push += dt; if (L.push > .8) zhSay('push', '暗い壁に、肩が沈んでいく。……向こう側が、ある。', 3); if (L.push > 2.8) { L.push = 0; doGlitch(.9); return zhNotYet('LEVEL ZH -337', '暗闇の中へ、音もなく抜け落ちた。どちらが上なのか、もう分からない。<br>この先（Level ZH -337）は……まだ作られていません。', '……暗い壁の前に、立っていた。'); } } else L.push = 0;
  setPrompt(useLabel());
}

// ---------- 笑顔だけのもの：ライトを向ける・走る・近づくと、寄ってくる ----------
function zhSmile(w, dt, run, moved) {
  const s = w.smile, L = l338; if (!s || cheat.god && L.chase > 0 && (L.chase = 0)) return false;
  const dx = cam.x - s.x, dy = cam.y - s.y, d = Math.hypot(dx, dy); if (d > 13) { L.chase = 0; return false; }
  const see = hsClear(w, s.x, s.y); if (d < 9 && see && inView(s.x, s.y, 9, .8)) zhSay('smile', '暗がりに、笑顔が浮かんでいる。……目と、歯だけだ。走らず、ライトを消して、離れたほうがいい。', 6);
  if (!cheat.god && see && ((vlight.on && d < 9 && inView(s.x, s.y, 9, .5)) || (run && moved > .005 && d < 6) || d < 1.7)) L.chase = Math.max(L.chase, 4.5);
  if (L.chase > 0) { L.chase -= dt; const v = .95 * dt / (d || 1), nx = s.x + dx * v, ny = s.y + dy * v; if (!solid(nx, s.y)) s.x = nx; if (!solid(s.x, ny)) s.y = ny; if ((L.beat = (L.beat || 0) - dt) < 0) { L.beat = Math.max(.35, d * .16); heartbeat(.35); } if (d < .55) { zhDead('smile'); return true; } }
  return false;
}

// ---------- 場所の移動 ----------
function zhMove(how, sec = .7, col = '#000') {
  const L = l338; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, sec, col); if (how === 'broken') { staticBurst(.6, .3); doGlitch(1); }
  setTimeout(() => { if (scene === 'level338' && l338 === L) enterLevel338(how); }, sec * 1000 + 80);
}
// Level ZH 336（暇道）へ：「11111」の扉・白い駅の果て
function zhTo336(sec) {
  const L = l338; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, sec);
  setTimeout(() => { if (scene === 'level338' && l338 === L) { fxFilter = ''; moveMul = 1; enterLevel336('zh338'); } }, sec * 1000 + 150);
}
function zhNotYet(name, text, back, col = '#000', sec = 1.2, after) {
  const L = l338, coat = L.coat; L.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, sec, col);
  setTimeout(() => {
    if (scene !== 'level338' || l338 !== L) return; unlockMouse(); if (after) after();
    showMsg(`<div>${name}</div><div class="jp">${text}</div><div class="k">PRESS ENTER</div>`, () => { if (scene !== 'level338' || l338 !== L) return; L.busy = false; L.coat = false; L.warm = Math.max(L.warm, .5); cam.h = level338.eye; cam.pitch = 0; L.px = cam.x; L.py = cam.y; state = 'game'; fadeTo(0, 1.5, col); toast(back + (coat ? '　着ていた防寒着は、消えていた。' : ''), 5); });
  }, sec * 1000 + 150);
}
function zhDead(kind) {
  const L = l338; if (L.dead) return; L.dead = L.busy = true; state = 'transition'; setPrompt(''); let t = 0; const h0 = cam.h;
  if (kind === 'smile') { doGlitch(1.4); staticBurst(1.2, .35); fadeTo(1, .5); } else { heartbeat(.4); animFn = dt => { t += dt; const k = Math.min(1, t / 2.4); cam.h = h0 + (.16 - h0) * k * k; }; setTimeout(() => { if (scene === 'level338') fadeTo(1, 1.6, '#dfe8ec'); }, 1300); }
  const text = { smile: '笑顔は、すぐ目の前にあった。<br>テープには、歯だけが、いつまでも映っている。', cold: '棚にもたれて座ると、もう、寒くはなかった。<br>テープには、風の音だけが残っている。', sick: '甘い味が消えないまま、床の冷たさだけが近づいてきた。<br>テープは、試食の台を見上げたまま途切れている。' }[kind];
  setTimeout(() => { if (scene !== 'level338' || l338 !== L) return; animFn = null; fxFilter = ''; moveMul = 1; unlockMouse(); showMsg(`<div>SIGNAL LOST</div><div class="jp">${text}</div><div class="k">PRESS ENTER</div>`, () => MP.active ? enterLevel338('rewind') : backToTitle()); }, 3200);
}

// ---------- 触れるもの ----------
CELL_USE[T_ZENTRY] = { label: () => '[E] 自動ドアを調べる', use: () => { noiseHit(.12, 'lowpass', 300, 1, .5); toast('「出口」と書いてあるのに、開かない。ガラスの向こうは、ただ白いだけだ。', 4.5); } };
CELL_USE[T_ZVENT] = { label: () => '[E] 通気口に入る', use: () => {
  const L = l338; if (L.busy) return; L.busy = true; noiseHit(.8, 'bandpass', 500, 5, .3, .1); state = 'transition'; setPrompt(''); toast('金属の管の中を、腹ばいで進む。風が、だんだん、草と、油の匂いに変わっていく。', 4); fadeTo(1, 1.4);
  setTimeout(() => { if (scene !== 'level338' || l338 !== L) return; fxFilter = ''; moveMul = 1; enterLevel28('vent'); }, 2600);
} };
CELL_USE[T_ZWET] = { label: () => '[E] 水につかった通気口を上る', use: () => { noiseHit(1.2, 'lowpass', 600, 1, .45, .05); zhNotYet('LEVEL 17', '冷たい水が、胸まで来た。水の中を、上へ、上へと這い上がる。やがて、鉄の匂いのする空気に顔が出た。<br>この先（Level 17）は……まだ作られていません。', '……ずぶ濡れで、通気口の前に立っていた。', '#0a2a30'); } };
CELL_USE[T_ZHALF] = { label: () => '[E] 埋まったカートを押し込む', use: () => { noiseHit(.6, 'lowpass', 220, 1, .5, .05); toast('カートごと、体が壁の中へ滑り込んだ。', 2); zhMove('broken', .5); } };
CELL_USE[T_ZDOOR] = { label: () => '[E] 白い扉を開ける', use: () => { noiseHit(.4, 'bandpass', 420, 4, .3, .05); zhMove('station'); } };
CELL_USE[T_Z11111] = { label: () => '[E] 「11111」と書かれた扉を開ける', use: () => { noiseHit(.5, 'bandpass', 380, 7, .3, .08); zhTo336(1); } };
CELL_USE[T_ZTEAR] = { label: () => '[E] 壁の裂け目を抜ける', use: () => zhMove('out') };
CELL_USE[T_ZDOWN] = { label: () => '[E] 階段を下りる', use: c => { l338.stair = level338.stairs.indexOf(c.cx); zhMove('beds'); } };
CELL_USE[T_ZUP] = { label: () => '[E] 階段を上る', use: () => zhMove('stair') };
const zhUse = (id, label, use) => { SPRITE_LABEL[id] = label; SPRITE_USE[id] = use; }, zhGone = s => { const w = level338; w.sprites = w.sprites.filter(q => q !== s); };
zhUse('zhup', '[E] 止まったエスカレーターを上る', () => { noiseHit(.3, 'lowpass', 400, 1, .4); zhMove('up', .9); });
zhUse('zhdown', '[E] 止まったエスカレーターを下りる', () => { noiseHit(.3, 'lowpass', 300, 1, .4); zhMove('down', .9); });
zhUse('zhfood', '[E] 食べ物を取る', s => { rustle(); l110s.bagF++; l110Save(); zhGone(s); toast(`袋入りのパンだ。日付は、書かれていない。鞄に入れた。（水 ${l110s.bagW}・食べ物 ${l110s.bagF}）`, 4.5); });
zhUse('zhwater', '[E] アーモンドウォーターを取る', s => { rustle(); l110s.bagW++; l110Save(); zhGone(s); toast(`棚の奥に、アーモンドウォーターがあった。鞄に入れた。（水 ${l110s.bagW}・食べ物 ${l110s.bagF}）`, 4.5); });
zhUse('zhdaily', '[E] 日用品を手に取る', s => {
  zhGone(s); rustle(); const k = s.k % 4;
  if (k === 0) { addBattery(.5); toast('乾電池だ。その場で、カメラのライトに入れた。', 4); } else if (k === 1) { l338.warm = Math.min(1, l338.warm + .35); toast('使い捨てカイロだ。……まだ、温かくなる。', 4); } else toast(['', '', 'タオルを手に取った。値札には、自分の名前が書いてある。……棚に戻した。', '時計を手に取った。針が、逆に回っている。……棚に戻した。'][k], 5);
});
zhUse('zhcoat', () => l338.coat ? '[E] 防寒着を戻す' : '[E] 防寒着を着る', () => { rustle(); l338.coat = !l338.coat; toast(l338.coat ? '厚い上着を着た。風が、ずいぶんましになった。……この階層から持ち出すことは、できないらしい。' : '上着を、元の場所に掛けた。', 5); });
zhUse('zhtry', () => l338.msg.try ? '[E] 試食する（やめたほうがいい）' : '[E] 試食の台を見る', () => {
  if (zhSay('try', '「免费试吃」。無料の試食らしい。……どれも、つやつやしすぎている。鼻の奥が、つんとする。', 5.5)) return;
  gulp(); if (cheat.god) return toast('食べてみた。……何も起きない。', 3); if (l338.sick > .25) return zhDead('sick'); l338.sick = 1; l338.warm = Math.max(.05, l338.warm - .2); doGlitch(.7); heartbeat(.4); toast('……苦い。舌がしびれて、床がゆっくり傾いていく。毒だ。', 5);
});
zhUse('zhrest', '[E] 長椅子で休む', () => { const L = l338; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, 1); setTimeout(() => { if (scene !== 'level338' || l338 !== L) return; L.warm = 1; L.sick = 0; L.busy = false; state = 'game'; fadeTo(0, 1.4); toast('しばらく、座っていた。……体の芯まで、温まった。', 4.5); }, 1900); });
zhUse('zhrelic', '[E] 展示品を見る', s => toast(['古いラジオだ。札には「最後の放送　日付不明」とある。……耳を近づけると、かすかに誰かの寝息が聞こえる。', '青い花の壺だ。よく見ると、花は、黄色い部屋の間取り図になっている。', '古いカメラだ。札には「撮影者は、写真の中にいます」とある。', '黄ばんだ写真立てだ。写っている売場は、ここだ。……通路の奥に、カメラを持った人が立っている。'][s.k], 6.5));
zhUse('zhchem', '[E] 封鎖された化学区を覗く', () => { noiseHit(1.4, 'highpass', 2600, 1, .05, .4); toast('「禁止入内」。倒れた机、割れたランプ、床に広がった緑色の液体。……目が痛い。中には入れない。', 5.5); });
zhUse('zhbed', '[E] ベッドを調べる', () => toast(pick(['暗い緑色の毛布は、きちんと整えられている。……まだ、少しだけ温かい。', '枕の下に、切符が 1 枚あった。行き先の欄は、空白だ。', 'どのベッドも、同じ向きだ。……誰かが来るのを、待っているように。']), 4.5));
