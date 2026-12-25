// ---------- Level 263η（肉喰石殿） ----------
// ・いろいろな石で出来た遺跡が、どこまでも続く。昼夜があり、晴れと雨が不規則に入れ替わる（雨と日の熱は、遺跡の上で止まる）。危険度 2/5、追ってくる敵はいない
// ・敵対的なものがこの階層へ入ると、その場所が赤く光り、それは蝋燭のように溶けて石に吸われる（l63Red）。見たり聞いたりすると、気力（L.sp：0〜100）が減る
// ・気力は、食べ物・飲み物・ソファ・時間で戻る。ワードローブの中なら、見えも聞こえもしない。0 になると気を失い、入口の通路で目を覚ます
// ・赤く光る場所へ踏み込むと、記録が終わる（近づくと警告が出る）
// ・入口：Level 176η のコンテナの奥の、遺跡のポスター ／ 662η・745η・254.1η は未作成
// ・出口：古いベビーカー → Level 333η ／ 行き先を作ると現れる： 白いソファで目を閉じる → 204η・小さい木箱 → 612η・ワードローブに長くこもる → 140η
let level263 = null, l263 = null;
const L63_OUT = { sofa: 'Level 204 η', crate: 'Level 612 η', pram: 'Level 333 η', robe: 'Level 140 η' }, L63_DAY = 900, L63_HIDE = 45;
const l63On = L => scene === 'level263' && l263 === L, l63D = s => Math.hypot(l63W(s.x - cam.x), l63W(s.y - cam.y)), l63Say = (id, s, sec = 5) => { const L = l263; if (L.msg[id] || L.quiet > L.t) return false; L.msg[id] = 1; L.quiet = L.t + sec + 1.5; toast(s, sec); return true; };

function enterLevel263(how) {
  const w = buildLevel263(levelSeed()); w.seed = lastSeed; level263 = w; world = w; scene = 'level263'; animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1;
  const L = l263 = { how, t: 0, msg: {}, quiet: 0, walk: 0, busy: false, sit: null, gup: 0, hide: null, hideT: 0, sp: 100, day0: .16, rain: 0, rainT: 70 + Math.random() * 80, redT: 42 + Math.random() * 14, redN: 0, warn: 0, amb: 0, bird: 6, heart: 0, compass: false };
  w.blockFn = l63Block; w.wrapP = L63.P; setLevelName('LEVEL 263η'); saveProgress('level263'); placePlayer(w.spawn); cam.h = w.eye; L.px = cam.x; L.py = cam.y; l63Time(0); if (humGain) humGain.gain.setTargetAtTime(0, actx.currentTime, .5);
  state = 'transition'; doGlitch(.25); fadeTo(0, 2.4, '#e8dcc4'); setTimeout(() => { if (l63On(L) && state === 'transition' && !L.busy) state = 'game'; }, 1000);
  setTimeout(() => { if (l63On(L)) { L.quiet = L.t + 7; toast(how === 'rewind' ? '……テープはここから続いている。高い石の壁に、はさまれた通路だ。' : '高い石の壁に、両側をはさまれている。……乾いた土の匂い。だれかが積んだ、古い遺跡だ。', 5.5); } }, 1700);
}
// 昼夜と天気。15 分で一日
function l63Time(dt) {
  const L = l263, w = level263; w.day = MP.active ? Date.now() / 1000 / L63_DAY % 1 : (L.day0 + L.t / L63_DAY) % 1; if ((L.rainT -= dt) < 0) { L.rain = L.rain ? 0 : .7 + Math.random() * .3; L.rainT = (L.rain ? 50 : 90) + Math.random() * 110; } w.rain += (L.rain - w.rain) * (1 - Math.exp(-dt * .22)); if (w.rain < .004) w.rain = 0;
}
function l63Block(x, y) { const w = level263, X = x - L63.M, Y = y - L63.M; if (w.hAt(X, Y) > .11) return true; for (let k = 0; k < 8; k++) if (w.hAt(X + Math.cos(k * .7854) * .17, Y + Math.sin(k * .7854) * .17) > .11) return true; return false; }
function l63Step() { noiseHit(.1, 'bandpass', 1100 + Math.random() * 700, 1.1, .1, .004); noiseHit(.11, 'lowpass', 180, 1, .2); if (Math.random() < .35) noiseHit(.05, 'highpass', 3200 + Math.random() * 900, 2, .035); }

function updateLevel263(dt) {
  const L = l263, w = level263; if (!L || !w) return; L.t += dt; w.t = L.t; l63Time(dt); l63Reds(dt); if (state !== 'game') return;
  const { M, P } = L63; for (const k of ['x', 'y']) { const p = 'p' + k; if (cam[k] < M) { cam[k] += P; L[p] += P; } else if (cam[k] >= M + P) { cam[k] -= P; L[p] -= P; } } for (const s of w.sprites) { s.x = cam.x + l63W(s.x - cam.x); s.y = cam.y + l63W(s.y - cam.y); }
  L.walk += Math.hypot(cam.x - L.px, cam.y - L.py); L.px = cam.x; L.py = cam.y; const go = keys.KeyW || keys.ArrowUp || keys.KeyS || keys.ArrowDown || Math.hypot(touchMove.x, touchMove.y) > .3;
  if (L.hide) { moveMul = 0; L.hideT += dt; if (L.hideT > 4) l63Say('hide', '戸を閉めると、何も見えない。外の音も、ここまでは届かない。', 4.5); if (L.hideT > L63_HIDE && l20Has(L63_OUT.robe)) l63Say('long', 'どれくらい、こうしているのだろう。……暗闇の奥行きが、さっきまでと違う。', 5.5); }
  else if (L.sit) { moveMul = 0; cam.h += (.42 - cam.h) * (1 - Math.exp(-dt * 3)); L.gup = go ? L.gup + dt : 0; if (L.gup > .5) l63Rise(); } else { moveMul = L.sp < 30 ? .78 : 1; cam.h += (w.eye - cam.h) * (1 - Math.exp(-dt * 6)); }
  L.sp = Math.min(100, L.sp + dt * (L.sit ? 5 : L.hide ? 2 : .16)); const low = Math.max(0, (45 - L.sp) / 45); fxFilter = low > .02 ? `saturate(${(1 - low * .75).toFixed(2)}) brightness(${(1 - low * .22).toFixed(2)})` : ''; if (low > .1 && (L.heart -= dt) < 0) { L.heart = 1.15 - low * .4; noiseHit(.12, 'lowpass', 90, 1, .3 * low); setTimeout(() => l63On(L) && noiseHit(.1, 'lowpass', 75, 1, .22 * low), 190); }
  if (L.sp <= 0 && !cheat.god) return l63Faint();
  // ---- 気づくこと ----
  if (L.walk > 14) l63Say('stone', '積まれた石は、色も手ざわりも、一つずつ違う。……ひとつの山から切り出した物ではない。', 5.5); if (Math.hypot(l63W(w.tower.x + M - cam.x), l63W(w.tower.y + M - cam.y)) < 4.4) l63Say('tower', '円い塔だ。入口も、窓も、どこにも無い。……何のために、積んだのだろう。', 5);
  if (w.rain > .5) l63Say('rain', '雨だ。……なのに、一粒も落ちてこない。頭の上の、何も無い所で、はじけて消えている。', 5.5); if (w.night > .7) l63Say('night', '夜になった。星は、知っている空と同じに見える。', 4.5); if (L.walk > 120) l63Say('hall', '広い囲いの真ん中に、人の集まる場所のような空き地がある。……ここで何かを、決めていたのかもしれない。', 5.5);
  l63Sound(dt, low); if (l63On(L) && !L.busy) setPrompt(L.sit || L.hide ? SPRITE_LABEL.l63obj(L.sit || L.hide) : useLabel());
}
// ================= 赤い光 =================
function l63Spot() { const w = level263, X = cam.x - L63.M, Y = cam.y - L63.M; for (let t = 0; t < 80; t++) { const a = t < 40 && Math.random() < .6 ? cam.a + (Math.random() - .5) * 1.6 : Math.random() * 6.283, d = 9 + Math.random() * 15, x = l63B(X + Math.cos(a) * d), y = l63B(Y + Math.sin(a) * d); let ok = true; for (let k = 0; k < 8 && ok; k++) ok = w.hAt(x + Math.cos(k * .785) * .4, y + Math.sin(k * .785) * .4) <= 0; if (ok) return { x, y }; } return null; }
function l63Red(p = l63Spot()) { const L = l263; if (!p) return null; const r = { ...p, z: .5, k: 0, t: 0, melt: 0, fig: 1, seen: 0, cry: 0 }; level263.reds.push(r); L.redN++; const v = Math.max(.15, 1 - l63Dr(r) / 34) * (L.hide ? .1 : 1); noiseHit(2.4, 'lowpass', 120, 1, .5 * v, .9); blip(58, 2.6, 'sine', .12 * v); return r; }
const l63Dr = r => Math.hypot(l63W(r.x + L63.M - cam.x), l63W(r.y + L63.M - cam.y));
function l63See(r) { const w = level263, X = cam.x - L63.M, Y = cam.y - L63.M, dx = l63W(r.x - X), dy = l63W(r.y - Y), d = Math.hypot(dx, dy); if ((dx * Math.cos(cam.a) + dy * Math.sin(cam.a)) / d < .62) return false; for (let t = .3; t < d - .3; t += .12) if (w.hAt(X + dx * t / d, Y + dy * t / d) > .62) return false; return true; }
function l63Reds(dt) {
  const L = l263, w = level263; if (state === 'game' && !L.busy && !w.reds.length && (L.redT -= dt) < 0) { L.redT = 85 + Math.random() * 75; l63Red(); }
  for (const r of w.reds) {
    r.t += dt; const t = r.t, up = Math.min(1, t / 1.1), dn = Math.max(0, Math.min(1, (14 - t) / 4)); r.k = up * dn * (.9 + .1 * Math.sin(t * 9)) * (t < .5 && Math.sin(t * 60) > .2 ? .4 : 1); r.melt = Math.max(0, Math.min(1, (t - 1.2) / 7.6)); r.z = .55 - r.melt * .4; r.fig = t < 10 ? 1 : 0; if (state !== 'game' || L.busy) continue;
    const d = l63Dr(r), near = Math.max(.12, 1 - d / 32), mute = L.hide ? .08 : 1;
    if (t > 1.3 && r.cry < 5 && t > 1.3 + r.cry * 1.25) { const v = near * mute * (1 - r.cry * .14), f = 420 - r.cry * 52; r.cry++; blip(f, 1.3, 'sawtooth', .028 * v); blip(f * 1.012, 1.35, 'triangle', .05 * v); noiseHit(1.2, 'bandpass', f * 2.2, 3, .13 * v, .25); if (!L.hide && d < 30) { L.sp -= 2.6 * near; } }
    if (t > 1 && t < 9.5 && !L.hide && l63See(r)) { r.seen += dt; L.sp -= dt * (1.6 + 3.4 * near); if (r.seen > .5) l63Say('see', '赤く光る場所で、何かが、溶けている。……熱した蝋燭のように崩れて、石の中へ、吸い込まれていく。', 6); }
    if (t > 3 && !L.hide) { if (l63Say('first', '遠くで、何かが叫んだ。空の一方が、赤い。……胸の奥が、すっと冷たくなる。', 5.5)) continue; if (L.compass && t < 3.4 && !r.dir) { r.dir = 1; const a = Math.atan2(l63W(r.y + L63.M - cam.y), l63W(r.x + L63.M - cam.x)), n = ['東', '南東', '南', '南西', '西', '北西', '北', '北東'][(Math.round(a / .7854) + 8) % 8]; toast(`方位磁石の針が、${n}へ振れて止まった。……赤い光は、そちらだ。`, 4); } }
    if (r.k > .35 && d < 5.2 && !cheat.god && !noclip) { L.sp -= dt * 7 * (1 - d / 6); if ((L.warn -= dt) < 0) { L.warn = 2.2; doGlitch(.18); staticBurst(.2, .06 * near); toast(d < 3 ? '足もとの石が、熱い。……これ以上、近づいてはいけない。' : '赤い光が、肌にまとわりつく。離れたほうがいい。', 3); } if (d < 1.35) return l63End(); }
  }
  w.reds = w.reds.filter(r => r.t < 14);
}
function l63Faint() { const L = l263, w = level263; if (L.busy) return; L.busy = true; L.sit = null; state = 'transition'; setPrompt(''); toast('耳の奥で、まだ、あの声がしている。……立って、いられない。', 4); doGlitch(.5); fadeTo(1, 2, '#000'); const h0 = cam.h; let t = 0; animFn = dt => { if (!l63On(L)) { animFn = null; return; } t += dt; cam.h = Math.max(.12, h0 - t * t * .3); }; setTimeout(() => { if (!l63On(L)) return; animFn = null; fxFilter = ''; w.reds.length = 0; L.redT = 70; L.sp = 55; L.day0 += .22; placePlayer(w.spawn); cam.h = .14; L.px = cam.x; L.py = cam.y; L.busy = false; state = 'game'; fadeTo(0, 2.6); toast('……石の通路で、目が覚めた。だいぶ、時間が過ぎたようだ。', 5); }, 4200); }
function l63End() {
  const L = l263; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); doGlitch(1); staticBurst(1.4, .2); fadeTo(1, 2.6, '#7a0d06'); noiseHit(3, 'lowpass', 140, 1, .6, .4); blip(46, 3, 'sine', .16);
  setTimeout(() => { if (!l63On(L)) return; animFn = null; fxFilter = ''; moveMul = 1; unlockMouse(); showMsg('<div>SIGNAL LOST</div><div class="jp">テープの最後は、画面いっぱいの赤い光で終わっている。<br>……カメラは、石の床の上に置かれたまま見つかった。まわりには、何も残っていなかった。</div><div class="k">PRESS ENTER</div>', () => MP.active ? enterLevel263('rewind') : backToTitle()); }, 3400);
}
function l63Sound(dt, low) {
  const L = l263, w = level263, on = f => () => { if (l63On(L)) f(); }, m = L.hide ? .15 : 1; if ((L.amb -= dt) < 0) { L.amb = 4 + Math.random() * 3; noiseHit(5, 'lowpass', 380, .6, .035 * m, 2); noiseHit(3.6, 'bandpass', 900, .5, .008 * m, 1.5); if (w.rain > .1) { noiseHit(6, 'highpass', 2400, .4, .05 * w.rain * m, 1.6); noiseHit(6, 'lowpass', 700, .5, .05 * w.rain * m, 1.6); } }
  if ((L.bird -= dt) < 0) { L.bird = 10 + Math.random() * 16; if (w.night < .3 && w.rain < .3 && !w.reds.length && !L.hide) for (let k = 0, n = 2 + (Math.random() * 3 | 0), f = 1500 + Math.random() * 700; k < n; k++) setTimeout(on(() => blip(f - k * 60, .13, 'sine', .009)), k * 210); }
}

// ================= 触れるもの =================
function l63Out(o, text, sec = 1.6) { const L = l263, name = L63_OUT[o]; if (L.busy || !l20Has(name)) return; L.busy = true; L.sit = L.hide = null; state = 'transition'; setPrompt(''); doGlitch(.4); toast(text, 4.5); fadeTo(1, sec, o === 'pram' ? '#cfe6f6' : '#000'); setTimeout(() => { if (!l63On(L)) return; animFn = null; moveMul = 1; fxFilter = ''; lightLevel = 1; l20Go(name, 'l263'); }, sec * 1000 + 800); }
function l63Rise() { const L = l263; L.sit = null; L.gup = 0; rustle(); }
function l63Open() { const L = l263, s = L.hide; if (L.hideT > L63_HIDE && l20Has(L63_OUT.robe)) { noiseHit(.2, 'lowpass', 300, 1, .5); fadeTo(1, 0); return l63Out('robe', '勢いよく、戸を開けた。……外は、石の遺跡ではなかった。', .8); } L.hide = null; cam.x = L.hx; cam.y = L.hy; cam.a = cam.ta = s.a; L.px = cam.x; L.py = cam.y; fadeTo(0, .7); noiseHit(.3, 'bandpass', 520, 4, .1, .05); rustle(); }
SPRITE_LABEL.l63obj = s => { const L = l263; if (!L || L.busy) return ''; if (L.sit) return l20Has(L63_OUT.sofa) ? '[E] 目を閉じて、深く腰掛ける' : '[E] 立ち上がる'; if (L.hide) return '[E] 戸を開ける'; if (s.gone) return ''; return { sofa: '[E] 白いソファに座る', pram: l20Has(L63_OUT.pram) ? '[E] 古いベビーカーに触れる' : '', robe: '[E] ワードローブに入る', crate: l20Has(L63_OUT.crate) ? '[E] 小さい木箱を開ける' : '', food: '[E] 食べ物と飲み物をもらう', compass: '[E] 方位磁石を拾う', rope: '[E] 新品のロープを見る', bridge: '[E] 橋の模型を見る', print: s.kind % 2 ? '[E] 写真を見る' : '[E] ポスターを見る' }[s.o]; };
SPRITE_USE.l63obj = s => { const L = l263; if (!L || L.busy) return; if (L.hide) return l63Open(); if (L.sit) return l20Has(L63_OUT.sofa) ? l63Out('sofa', '目を閉じて、体の重さをあずけた。……ソファは、どこまでも沈んでいく。', 2) : l63Rise(); if (!s.gone) L63_DO[s.o]?.(s, L); };
const L63_FOOD = ['トマトの缶詰と、ビスケット', '水と、いわしの缶詰', '知らない文字の缶詰と、果物の飲み物', '豆の煮込みの缶詰', '水と、乾いたパンの包み', '米の菓子と、甘い飲み物'];
const L63_DO = {
  sofa: (s, L) => { L.sit = s; L.gup = 0; cam.x = s.x + Math.cos(s.a) * .1; cam.y = s.y + Math.sin(s.a) * .1; cam.a = cam.ta = s.a; L.px = cam.x; L.py = cam.y; rustle(); toast(['遺跡の中に、白いソファが置いてある。……汚れ一つ、付いていない。', '背もたれに、体をあずけた。少しずつ、息が落ち着いていく。'][L.nS ? 1 : 0], 4.5); L.nS = 1; },
  pram: () => { noiseHit(.5, 'bandpass', 1900, 9, .05, .1); l63Out('pram', '持ち手に触れると、車輪がひとりでに回りはじめた。……どこかで、子供の笑う声がする。', 2); },
  robe: (s, L) => { L.hide = s; L.hideT = 0; const w = level263, f = [.62, .75, .9].map(d => [s.x + Math.cos(s.a) * d, s.y + Math.sin(s.a) * d]).find(p => !l63Block(...p)); L.hx = f ? f[0] : cam.x; L.hy = f ? f[1] : cam.y; noiseHit(.3, 'bandpass', 480, 4, .1, .05); setTimeout(() => l63On(L) && noiseHit(.1, 'lowpass', 260, 1, .4), 380); fadeTo(1, .5, '#000'); },
  crate: () => { noiseHit(.2, 'bandpass', 700, 4, .14); l63Out('crate', '木箱のふたを、持ち上げた。……中は暗くて、底が見えない。のぞき込んだ体が、傾いていく。'); },
  food: (s, L) => { s.gone = true; if (s.p) s.p.off = true; gulp(); L.sp = Math.min(100, L.sp + 38); l110s.bagW += 1; l110s.bagF += 1; l110Save(); toast(`${L63_FOOD[s.kind % 6]}だ。どれも、封は切られていない。\n少し口にすると、気持ちが落ち着いた。${l36Bag()}`, 4.5); },
  compass: (s, L) => { s.gone = true; if (s.p) s.p.off = true; L.compass = true; noiseHit(.05, 'highpass', 4200, 5, .12); toast('方位磁石を拾った。針は、北を指していない。……何かを、待つように震えている。', 5); },
  rope: () => toast('封を切ったばかりのような、新しいロープだ。……こんな所で、だれが、何を結ぼうとしたのだろう。', 4.5),
  bridge: s => toast(['石のアーチが三つ並んだ、橋の模型だ。', '赤い吊り橋の模型だ。細い糸まで、きちんと張ってある。', '鉄骨を組んだ、鉄道橋の模型だ。', '古い石橋の模型だ。人の乗る所が、すり減っている。'][s.kind % 4] + '……作った人の名前は、どこにも無い。', 4.5),
  print: s => toast(s.kind % 2 ? ['この遺跡を写した写真だ。同じ壁に、今と同じ形の影が落ちている。', '色あせた、遺跡の写真だ。塔のそばに、だれかの立っていた跡だけが写っている。', '赤い光の中の、遺跡の写真だ。……撮った人は、どうやって戻ったのだろう。'][(s.kind >> 1) % 3] : ['「石の遺跡へ」。旅行の案内のようなポスターだ。行き方は、書いていない。', '「赤い光の夜」。……赤く光る場所から離れるように、と小さく書いてある。', '「失われた石の都」。何かを裁く場だった、という説明がある。'][(s.kind >> 1) % 3], 5),
};
