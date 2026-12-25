// ---------- Level 14（Bloodstained Forest：血に染まった森） ----------
// ・危険度 5/5。暗赤色の草木が露に濡れた、暗い森。滝と、足もとに広がる星空から、不協和音が聞こえる
// ・不協和音は、ここに留まり続けるように心を操る。聞いているほど正気（l14.mind）が減り、足がそちらへ向かう。0 になると、テープは途切れる
//   正気を保つ手段：アーモンドウォーターを飲む（鞄 l110s.bagW と共用。森の荷物からも手に入る）／ 耳をふさぐ ／ 音から離れる
// ・襲ってくるものはいない。月に吠え続けるもの・土に潜ろうとしたまま動かないものは、こちらに気づきもしない（近くで聞くと、少し心が削れる）
// ・木の貼り紙には、本当のことと、「安全で快適」と誘う嘘が混ざっている
// ・入口：Level 13 の床へ外れ落ちる ／ Level -2 の階段（未作成）
// ・出口（行き先の階層がまだ無いものは出ない。作ると現れる）：黄色い所の大穴 → Level -25η ／ 炎の剣 → Level -14η ／ 乱れた木を 3 回叩く → 以前の Level 14（軍事病院。level14old.js）／
//   本当に遠く（190 マス）まで歩く → Level 28 ／ 木から落ちて着地 → Level 26 ／ ショッピングモール → Level ZH 338 ／ 矢印の落書きをたどる → Level -2 ／ 地面の薄い所へ外れ落ちる → Level Fantasy
let level14 = null, l14 = null;

function enterLevel14(how) {
  l14 = null; level14 = buildLevel14(levelSeed()); level14.seed = lastSeed;
  const w = level14; world = w; scene = 'level14';
  animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1; w.moonK = 0;
  setLevelName('LEVEL 14'); saveProgress('level14');
  l14 = { msg: {}, mind: 1, warned: 0, px: 0, py: 0, walk: 0, h: w.eye, ears: false, s: 0, up: null, arrow: 0, took: {}, howlT: 6 + Math.random() * 6, evT: 25 + Math.random() * 20, beat: 0, busy: false, dead: false };
  placePlayer(w.spawn); l14.px = cam.x; l14.py = cam.y;
  l14Audio();
  if (humGain) humGain.gain.setTargetAtTime(0, actx.currentTime, .4);
  state = 'transition'; doGlitch(.4); fadeTo(0, how === 'fell' ? 1.2 : 2.6);
  const ready = () => { if (scene === 'level14' && state === 'transition' && !l14.busy) state = 'game'; };
  if (how === 'fell') {                                       // 空から落ちてきて、落ち葉に受け止められる
    let z = 7, v = 0, t = 0; cam.h = z; cam.pitch = -PH * .3;
    animFn = dt => {
      if (scene !== 'level14') { animFn = null; return; }
      if (z > .16) { v += dt * 9; z = Math.max(.16, z - v * dt); cam.h = z; if (z <= .16) { thump(0); noiseHit(.9, 'bandpass', 1900, .7, .4, .01); doGlitch(.3); } return; }
      t += dt; if (t > 1.1) { cam.h = Math.min(w.eye, cam.h + dt * .5); cam.pitch *= 1 - dt * 3; if (cam.h >= w.eye) { cam.pitch = 0; animFn = null; ready(); } }
    };
  } else setTimeout(ready, 1000);
  const msg = how === 'rewind' ? '……テープはここから続いている。暗い赤の森だ。遠くで、何かが鳴っている。'
    : how === 'fell' ? '落ち葉の上に落ちた。……見上げても、床の穴はどこにも無い。\n暗い赤に染まった森が、どこまでも続いている。' : '暗い赤に染まった森だ。……木も、草も、落ち葉も、何かに濡れている。';
  setTimeout(() => { if (scene === 'level14') toast(msg, 7); }, how === 'fell' ? 3600 : 2000);
}
function l14Say(id, s, sec = 5) { if (l14.msg[id]) return false; l14.msg[id] = true; toast(s, sec); return true; }

// ---------- 音 ----------
let l14Snd = null;
function l14Audio() {
  if (!actx || l14Snd) return;
  const loop = (type, freq, q) => { const s = actx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const f = actx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = actx.createGain(); g.gain.value = 0; const p = actx.createStereoPanner(); s.connect(f); f.connect(g); g.connect(p); p.connect(bus); s.start(0, Math.random()); return { f, g, p }; };
  // 不協和音：わずかにずれた音の重なり
  const g = actx.createGain(), f = actx.createBiquadFilter(), p = actx.createStereoPanner(); g.gain.value = 0; f.type = 'lowpass'; f.frequency.value = 1600; f.connect(g); g.connect(p); p.connect(bus);
  [[174.6, .5], [185.2, .5], [247.3, .34], [261.9, .34], [370.8, .16], [524.6, .09]].forEach(([hz, v], i) => {
    const o = actx.createOscillator(), a = actx.createGain(), l = actx.createOscillator(), lg = actx.createGain(); o.type = i % 2 ? 'sine' : 'triangle'; o.frequency.value = hz; a.gain.value = v; l.frequency.value = .07 + i * .043; lg.gain.value = hz * .013; l.connect(lg); lg.connect(o.frequency); o.connect(a); a.connect(f); o.start(); l.start();
  });
  l14Snd = { wind: loop('lowpass', 230, .7), fall: loop('bandpass', 760, .4), dis: { g, f, p } };
}
function l14Quiet() { if (l14Snd) for (const k in l14Snd) l14Snd[k].g.gain.setTargetAtTime(0, actx.currentTime, .3); }
function l14Step() {
  if (l14 && l14.up) return;
  noiseHit(.2, 'bandpass', 1500 + Math.random() * 700, .8, .14, .02); noiseHit(.13, 'lowpass', 230, 1, .22); if (Math.random() < .12) noiseHit(.05, 'bandpass', 2600, 4, .16, .003);   // 濡れた落ち葉。ときどき枝を踏む
}
// 月への遠吠え：声が途中で裏返り、いつまでも伸びる
function l14Howl(pan, vol) {
  if (!actx) return; const t = actx.currentTime, D = 2.6 + Math.random() * 1.4, out = behindWall(Math.max(-1, Math.min(1, pan)), 900), o = actx.createOscillator(), g = actx.createGain(), b = 250 + Math.random() * 90; o.type = 'sawtooth';
  o.frequency.setValueAtTime(b * .7, t); o.frequency.linearRampToValueAtTime(b * 1.5, t + .7); o.frequency.linearRampToValueAtTime(b * 1.42, t + D * .7); o.frequency.linearRampToValueAtTime(b * .8, t + D);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .5); g.gain.setValueAtTime(vol, t + D * .6); g.gain.linearRampToValueAtTime(0, t + D); o.connect(g); g.connect(out); o.start(t); o.stop(t + D + .1);
}

// ---------- 毎フレーム ----------
const L14_MIND = [[.72, '……この音を、もう少し聞いていたい。そう思った。どうしてだろう。'], [.5, 'ここは、静かで、いい場所だ。……違う。そんなはずがない。何か飲むか、耳をふさがないと。'], [.3, '帰らなくてもいい気がしてきた。土が、やわらかそうだ。'], [.14, '月が、呼んでいる。']];
function updateLevel14(dt) {
  if (!l14) return;
  const w = level14, L = l14; w.t += dt; l14Stream(w);
  // ---- 不協和音 ----
  let s = 0, src = null, fd = 99, sd = 99;
  for (const q of w.src) { const d = Math.hypot(q.x - cam.x, q.y - cam.y); if (q.k === 'fall') fd = Math.min(fd, d); else sd = Math.min(sd, d); const v = Math.max(0, 1 - Math.max(0, d - 2) / 24) ** 1.6; if (v > s) { s = v; src = q; } }
  L.s = s; w.starK += (Math.max(0, Math.min(1, 1.5 - sd / 9)) - w.starK) * (1 - Math.exp(-dt * 1.2)); w.moonK += (Math.max(0, .55 - L.mind) * 1.8 - w.moonK) * (1 - Math.exp(-dt));
  const da = src ? Math.atan2(src.y - cam.y, src.x - cam.x) - cam.a : 0, side = src ? Math.sin(da) : 0, mind = L.mind;
  if (l14Snd) {
    const t = actx.currentTime, e = L.ears, D = l14Snd.dis; D.g.gain.setTargetAtTime((.012 + s * .13 + (1 - mind) * .03) * (e ? .3 : 1), t, .3); D.f.frequency.setTargetAtTime(e ? 240 : 1600, t, .2); D.p.pan.setTargetAtTime(side * .8 * Math.min(1, s * 3), t, .2);
    l14Snd.wind.g.gain.setTargetAtTime((.09 + .04 * Math.sin(w.t * .3)) * (e ? .5 : 1), t, .4); l14Snd.fall.g.gain.setTargetAtTime(.34 * Math.max(0, 1 - fd / 22) ** 2 * (e ? .25 : 1), t, .3); l14Snd.fall.p.pan.setTargetAtTime(src && src.k === 'fall' ? side * .6 : 0, t, .2);
  }
  w.fogK = cheat.bright ? .02 : .075 + (1 - mind) * .035;
  const bad = Math.max(0, .75 - mind) / .75; fxFilter = bad > .02 ? `saturate(${(1 + bad * .9).toFixed(2)}) hue-rotate(${(Math.sin(w.t * .9) * 16 * bad).toFixed(1)}deg) contrast(${(1 + bad * .15).toFixed(2)})` : '';
  if (state !== 'game') return;

  cam.h = L.h;
  const moved = Math.hypot(cam.x - L.px, cam.y - L.py), vx = cam.x - L.px, vy = cam.y - L.py; L.walk += moved;
  // ---- 正気 ----
  if (cheat.god) L.mind = 1;
  else {
    let r = -1 / 480 - s * s / 20; if (L.ears) r = s < .16 && mind < .7 ? 1 / 45 : r * .22;
    L.mind = Math.max(0, Math.min(1, mind + r * dt));
  }
  if (L.warned < L14_MIND.length && L.mind < L14_MIND[L.warned][0]) { toast(L14_MIND[L.warned][1], 5.5); L.warned++; }
  while (L.warned > 0 && L.mind > L14_MIND[L.warned - 1][0] + .1) L.warned--;
  if (L.mind < .4 && (L.beat -= dt) < 0) { heartbeat(.12 + (.4 - L.mind) * .5); L.beat = 1.5 - (.4 - L.mind) * 1.6; }
  if (L.mind <= 0) return l14Dead();
  // 音のするほうへ、体が勝手に向く・歩く。離れようとすると足が重い
  let mul = L.up ? 0 : L.ears ? .6 : 1;
  if (src && s > .1 && !L.ears && !cheat.god && !L.up) {
    const k = s * (.35 + (1 - L.mind) * .9), d = Math.hypot(src.x - cam.x, src.y - cam.y) || 1; cam.a += swayK() * (Math.sin(da) * k * dt * .42);
    if (d > 1.5) { const nx = cam.x + (src.x - cam.x) / d * k * dt * .42, ny = cam.y + (src.y - cam.y) / d * k * dt * .42; if (!blockedAt(nx, cam.y)) cam.x = nx; if (!blockedAt(cam.x, ny)) cam.y = ny; }
    if (moved > .002 && ((src.x - cam.x) * vx + (src.y - cam.y) * vy) / (d * moved) < -.2) { mul *= 1 - Math.min(.5, k * .6); l14Say('heavy', '離れようとすると、足が重い。……音が、引き止めている。', 4.5); }
  }
  moveMul = mul; L.px = cam.x; L.py = cam.y;
  // ---- 気づき ----
  if (s > .22) l14Say('dis', 'どこかから、調子の外れた音が重なって聞こえる。……頭の奥が、じんと痺れる。', 5.5);
  if (fd < 11) l14Say('fall', settings.blood === 'red' ? '木の間に、滝が見える。水は、森と同じ暗い赤だ。' : '木の間に、滝が見える。……水の音に、聞き覚えの無い音が混じっている。', 4.5);
  if (sd < 9) l14Say('stars', '森が途切れて、地面に夜空が広がっている。……星が、足の下にある。', 5);
  if (sd < 3.5) l14Say('stars2', '足の下には何も無いのに、落ちない。星が、ゆっくり瞬いている。……ずっと、ここにいてもいい。', 5.5);
  for (const h of w.howls) { const d = Math.hypot(h.x - cam.x, h.y - cam.y); if (d < 34 && (L.howlT -= dt) < 0) { L.howlT = 5 + Math.random() * 6; l14Howl(Math.sin(Math.atan2(h.y - cam.y, h.x - cam.x) - cam.a), .16 * (1 - d / 36) * (L.ears ? .3 : 1)); if (d < 6 && !L.ears && !cheat.god) L.mind = Math.max(.02, L.mind - .03); l14Say('howl', '森のどこかで、何かが吠えている。……いつまでも、やまない。', 5); } }
  if ((L.evT -= dt) < 0) { L.evT = 26 + Math.random() * 30; if (Math.random() < .5) { noiseHit(.07, 'bandpass', 1500, 5, .1, .003); } else { noiseHit(1.6, 'bandpass', 1300, .8, .05, .5); } if (L.mind < .5) { l5Voice(Math.random() * 1.6 - .8, .05, 1.4); toast('耳もとで、誰かが「おかえり」と言った。', 3.5); } }
  // 本当に遠くまで歩くと、森の色が変わり、Level 28 に出る
  const far = Math.hypot(cam.x - w.spawn.x, cam.y - w.spawn.y);
  if (far > 105) l14Say('far1', 'ずいぶん、遠くまで来た。……木の幹が、少しだけ青く見える。', 5);
  if (far > 150) { l14Say('far2', '赤い葉が、もう、ほとんど落ちていない。空の色も、違う気がする。', 5); fxFilter = `hue-rotate(${(-Math.min(1, (far - 150) / 40) * 110).toFixed(0)}deg)`; }
  if (far > 190 && !L.busy) { L.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, 1.6, '#26306e'); setTimeout(() => { if (scene !== 'level14' || l14 !== L) return; fxFilter = ''; moveMul = 1; enterLevel28('far'); }, 2200); return; }
  if (l14Places(w)) return;
  setPrompt(useLabel());
}
const l14Near = (x, y) => Math.hypot(x - cam.x, y - cam.y);
function l14Places(w) {
  const L = l14; if (L.up) return false;
  for (const p of w.pools) {
    const d = l14Near(p.x, p.y);
    if (p.k === 'yellow' && d < 9) l14Say('yellow', '落ち葉も木も、不自然なほど黄色くなっている所がある。', 4.5);
    if (p.k === 'hole') { if (d < 3) l14Say('hole', '黄色い地面の真ん中に、大きな穴が開いている。底は見えない。', 4.5); if (d < .85) { l14Hole(p); return true; } }
    if (p.k === 'thin') { if (d < 7) l14Say('thin', '落ち葉の間から、明るい光が漏れている所がある。……地面の下が、昼のように明るい。', 5); if (d < .8) { l14Thin(p); return true; } }
    if (p.k === 'glow' && d < 10) l14Say('sword', '木の間で、何かが燃えている。……剣だ。地面に、突き立てられている。', 4.5);
    if (p.k === 'pale' && d < 11) l14Say('mall', '森の中に、明かりのついた建物がある。……ショッピングモールだ。', 4.5);
  }
  // 矢印の落書き：順番に
  for (const c of w.chunks.values()) if (c.arrows) {
    const i = c.arrows.findIndex(t => l14Near(t.x, t.y) < 1.5); if (i < 0) continue;
    if (L.arC !== c.cx + ',' + c.cy) { L.arC = c.cx + ',' + c.cy; L.arrow = 0; }
    if (i === L.arrow) { L.arrow++; if (i === 0) toast('木の幹に、白い矢印の落書きがある。まだ、塗料が乾いていない。', 4); else if (i === 3) toast('次の木にも、矢印。……誰かが、道を残している。', 3.5); }
    if (i === c.arrows.length - 1) { if (L.arrow === c.arrows.length) { L.arrow = 0; l14NotYet('Level -2', '最後の矢印は、下を指していた。落ち葉を払うと、コンクリートの階段が、地面の下へ続いていた。', '……階段は、落ち葉に埋もれて見えなくなっていた。'); return true; } l14Say('arrowLast', '矢印が、下を指している。……何も無い。最初の矢印から、順番にたどらないといけないのかもしれない。', 5.5); }
  }
  return false;
}

// ---------- 正気を保つ・草の露 ----------
const l14Drink = () => l110s.bagW > 0 && l14.mind < .72;
FLOOR_USE.push({
  label: () => {
    if (scene !== 'level14' || !l14 || l14.busy) return ''; if (l14.up) return '[E] 飛び降りる';
    if (l14Drink()) return `[E] アーモンドウォーターを飲む（残り ${l110s.bagW}）`; if (l14.ears) return '[E] 耳から手を離す'; if (l14.s > .1 || l14.mind < .65) return '[E] 耳をふさぐ';
    return cam.pitch < -PH * .3 ? (l14.msg.dew ? '[E] 露をすする' : '[E] 草の露に触れる') : '';
  },
  use: () => {
    if (l14.up) return l14Jump();
    if (l14Drink()) { l110s.bagW--; l110Save(); gulp(); l14.mind = Math.min(1, l14.mind + .6); toast(`アーモンドウォーターを飲んだ。頭の中の霧が、すっと晴れた。（残り ${l110s.bagW}）`, 4.5); return; }
    if (l14.ears || l14.s > .1 || l14.mind < .65) { l14.ears = !l14.ears; rustle(); toast(l14.ears ? '両手で、耳をふさいだ。……音が、遠くなった。歩くのは、遅くなる。' : '耳から手を離した。', 3); return; }
    if (l14Say('dew', '赤い露が、指先についた。水よりも重くて、かすかに甘い匂いがする。……飲んではいけない。', 5.5)) return;
    gulp(); l14.mind = Math.max(.02, l14.mind - .4); doGlitch(.5); toast('……甘い。飲んだ瞬間、森の色が濃くなった。頭の中で、音が鳴り始める。', 5);
  },
});

// ---------- 触れるもの ----------
const L14_NOTES = [
  ['', '<p>音を聞くな。</p><p>滝と、地面の星空。鳴っているのはあそこだ。聞いていると、帰りたくなくなる。</p><p>耳をふさげ。アーモンドウォーターがあるなら、飲め。鞄を置いていった奴がいる。探せ。</p><p>それから、<b>ここが安全だと書いてある紙は、全部うそだ。</b></p>'],
  ['', '<p>黄色くなっている場所を見つけた。葉も幹も、そこだけ黄色い。</p><p>真ん中に大穴がある。仲間は、通っていった。</p>'],
  ['', '<p>白い矢印は、信じていい。ただし、最初の木から順番に。最後の木は、下を指している。</p>'],
  ['', '<p>一本だけ、映像が壊れたみたいに震えている木がある。</p><p>三回叩いたやつは、消えた。……消える前に、青いタイルの部屋が見えた。昔の Level 14 だ。</p>'],
  ['', '<p>枝がはしごのように出ている木なら、登れる。</p><p>あいつは、上から落ちた。地面に着いた瞬間、いなくなった。</p>'],
  ['Level 14 のご案内', '<p>Level 14 は、静かで、安全で、とても快適な空間です。</p><p>きれいな滝のそばで、ゆっくりお休みください。耳をすませば、すばらしい音楽が聞こえます。</p><p>帰る必要は、ありません。</p>'],
  ['おすすめの過ごし方', '<p>草の露は、甘くておいしい飲み物です。</p><p>足もとの星空に寝転んで、月をながめましょう。</p><p>みんな、ここが気に入って、ずっといます。</p>'],
  ['ようこそ', '<p>危険度：0/5　安全　快適</p><p>耳をふさがないでください。音は、あなたの味方です。</p>'],
  ['', '<p>あれは、もう俺たちを見ていない。月しか見ていない。</p><p>土に潜ったやつは、自分で掘った。止めても、笑っていた。</p>'],
];
SPRITE_LABEL.l14note = '[E] 貼り紙を読む';
SPRITE_USE.l14note = s => {
  const need = { 1: 'Level -25η', 2: 'Level -2', 4: 'Level 26' }[s.note], n = L14_NOTES[need && !l20Has(need) ? 8 : s.note]; rustle(); openReader([`${n[0] ? `<h3>${n[0]}</h3>` : ''}${n[1]}`], 0);
  if (n[0] && !l14.msg['n' + s.note]) { l14.msg['n' + s.note] = true; if (!cheat.god) l14.mind = Math.max(.05, l14.mind - .1); }   // 嘘の案内：読むだけで、少し引き込まれる
};
SPRITE_LABEL.l14pack = '[E] 置き去りの荷物を調べる';
SPRITE_USE.l14pack = s => { l14.took[s.key] = true; l14Gather(level14); rustle(); l110s.bagW += 2; l110Save(); toast(`誰かの荷物だ。中に、アーモンドウォーターが 2 本残っていた。鞄に入れた。（水 ${l110s.bagW}・食べ物 ${l110s.bagF}）`, 5.5); };
SPRITE_LABEL.l14fall = '[E] 滝の水に触れる';
SPRITE_USE.l14fall = () => { noiseHit(.6, 'bandpass', 900, 1, .3, .03); if (!cheat.god) l14.mind = Math.max(.05, l14.mind - .12); toast('生ぬるい。……水音の中に、歌のようなものが混ざっている。もっと近くで聞きたくなって、慌てて手を引いた。', 6); };
SPRITE_LABEL.l14howl = '[E] 吠えているものを見る';
SPRITE_USE.l14howl = () => toast('すぐそばに立っても、こちらを見ない。月だけを見上げて、吠え続けている。……声は、とっくに枯れている。', 6);
SPRITE_LABEL.l14buried = '[E] 土に潜っているものを見る';
SPRITE_USE.l14buried = () => toast('自分で掘った土の中へ、頭から潜ったまま、動かなくなっている人だ。……もう、息はしていない。', 5.5);
SPRITE_LABEL.l14bones = '[E] 骨を見る';
SPRITE_USE.l14bones = () => { noiseHit(.12, 'bandpass', 1400, 5, .16); toast('落ち葉の中に、白い骨が並んでいる。逃げようとした様子は、無い。', 5); };
SPRITE_LABEL.l14sword = '[E] 炎の剣に触れる';
SPRITE_USE.l14sword = () => { noiseHit(1.6, 'bandpass', 900, .6, .5, .05); l14NotYet('Level -14η', '熱くない、と思った次の瞬間、炎が腕を駆け上がり、視界のすべてが白く燃えた。', '……炎が消えると、手には火傷ひとつ無かった。', '#ffb36a'); };
SPRITE_LABEL.l14mall = '[E] ショッピングモールに入る';
SPRITE_USE.l14mall = () => {
  const L = l14; if (L.busy) return; noiseHit(.9, 'bandpass', 500, 2, .16, .2); blip(1320, .4, 'sine', .04); setTimeout(() => blip(1050, .6, 'sine', .04), 300);
  L.busy = true; state = 'transition'; setPrompt(''); toast('自動ドアが、音もなく開いた。……中から、冷たい風が吹いてくる。', 3); fadeTo(1, 1.4, '#fff');
  setTimeout(() => { if (scene !== 'level14' || l14 !== L) return; fxFilter = ''; moveMul = 1; enterLevel338('forest'); }, 1900);
};
SPRITE_LABEL.l14glitch = '[E] 乱れている木を叩く';
SPRITE_USE.l14glitch = s => {
  s.hits++; thump(0); staticBurst(.25, .22); doGlitch(.25 + s.hits * .15); if (s.hits < 3) return toast(s.hits === 1 ? '叩いた所から、映像がひび割れるように乱れた。' : '一瞬、森が消えて、青いタイルの壁が見えた。', 3.5);
  s.hits = 0; const L = l14; L.busy = true; state = 'transition'; setPrompt(''); toast('木が、画素になって崩れた。その向こうに、この階層の、以前の姿が見える。', 3); fadeTo(1, 1.4, '#0c2c34');
  setTimeout(() => { if (scene !== 'level14' || l14 !== L) return; fxFilter = ''; moveMul = 1; enterLevel14old('glitch'); }, 1900);
};
SPRITE_LABEL.l14climb = () => l14.up ? '' : '[E] 木に登る';
SPRITE_USE.l14climb = s => {
  if (l14.up) return l14Jump();
  state = 'transition'; setPrompt(''); l14.busy = true; l14.ears = false; const x0 = cam.x, y0 = cam.y, a = Math.atan2(cam.y - s.y, cam.x - s.x), X = s.x + Math.cos(a) * .5, Y = s.y + Math.sin(a) * .5; let t = 0, n = 0;
  animFn = dt => { t += dt; const k = Math.min(1, t / 3.4); cam.x = x0 + (X - x0) * Math.min(1, k * 3); cam.y = y0 + (Y - y0) * Math.min(1, k * 3); cam.h = level14.eye + (2.9 - level14.eye) * k + Math.sin(k * 25) * .03; if (t > n * .55) { n++; rustle(); noiseHit(.12, 'lowpass', 420, 1, .3); }
    if (k >= 1) { animFn = null; l14.busy = false; l14.h = 2.9; l14.up = s; state = 'game'; toast('枝の上に立った。……赤い森が、霧の果てまで続いている。月だけが、少し近い。', 5); } };
};
function l14Jump() {
  const s = l14.up; if (!s || l14.busy) return; l14.busy = true; state = 'transition'; setPrompt(''); let v = 0, a = Math.atan2(cam.y - s.y, cam.x - s.x); toast('枝から、足を離した。', 2);
  animFn = dt => { v += dt * 7; cam.h -= v * dt; cam.x += Math.cos(a) * dt * .5; cam.y += Math.sin(a) * dt * .5; if (cam.h > .3) return; cam.h = .3; animFn = null; l14.up = null; l14.h = level14.eye; thump(0); if (!l20Has('Level 26')) { l14.busy = false; state = 'game'; rustle(); toast('落ち葉の上に、飛び降りた。……森の音は、変わらない。', 3.5); return; } doGlitch(.8);
    l14NotYet('Level 26', '足が落ち葉に触れた瞬間、森の音がすべて消えた。まぶしい。まわりに、もう木は無い。', '……瞬きをすると、木の根もとに立っていた。', '#fff', .25); };
}
// 大穴に落ちる
function l14Hole(p) {
  l14.busy = true; state = 'transition'; setPrompt(''); noiseHit(1.8, 'bandpass', 500, .7, .4, .4); toast('足もとの地面が、終わっていた。', 2);
  let v = 0; animFn = dt => { v += dt * 3; cam.h -= v * dt; cam.x += (p.x - cam.x) * dt * 3; cam.y += (p.y - cam.y) * dt * 3; if (cam.h < .05) cam.h = .05; };
  setTimeout(() => { if (scene !== 'level14') return; const a = Math.random() * 6.28; l14NotYet('Level -25η', '落ちるほど、まわりが黄色く、明るくなっていく。', '……黄色い落ち葉の上に、仰向けに倒れていた。', '#d8b02a', .5, () => { animFn = null; cam.x = p.x + Math.cos(a) * 2.6; cam.y = p.y + Math.sin(a) * 2.6; }); }, 500);
}
// 地面へ外れ落ちる → Level Fantasy
function l14Thin(p) {
  const L = l14; L.busy = true; state = 'transition'; setPrompt(''); noiseHit(1.6, 'bandpass', 900, .7, .3, .3); doGlitch(.4); toast('踏んだ地面が、水のようにやわらかく沈んだ。', 2.5);
  let v = 0; animFn = dt => { v += dt * 1.6; cam.h = Math.max(.05, cam.h - v * dt); cam.x += (p.x - cam.x) * dt * 3; cam.y += (p.y - cam.y) * dt * 3; }; fadeTo(1, 1.5, '#e6f2f6');
  setTimeout(() => { if (scene !== 'level14' || l14 !== L) return; animFn = null; fxFilter = ''; moveMul = 1; cam.pitch = 0; enterFantasy('l14'); }, 1900);
}
function l14NotYet(name, text, back, col = '#000', sec = 1.3, after) {
  l14.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, sec, col);
  setTimeout(() => {
    if (scene !== 'level14') return; if (after) after(); const L = l14;
    l20Gate(name, text, () => { if (scene !== 'level14' || l14 !== L) return; L.busy = false; L.mind = Math.max(L.mind, .6); cam.h = L.h; cam.pitch = 0; L.px = cam.x; L.py = cam.y; state = 'game'; fadeTo(0, 1.6, col); toast(back, 4.5); }, 'l14');
  }, sec * 1000 + 150);
}

// ---------- 正気を失う：月のほうを向いて、動けなくなる ----------
function l14Dead() {
  const L = l14; if (L.dead) return; L.dead = L.busy = true; state = 'transition'; setPrompt(''); moveMul = 0; level14.moonK = 1;
  let t = 0; const a0 = cam.a, d = Math.atan2(Math.sin(L14.MOON - a0), Math.cos(L14.MOON - a0)), p0 = cam.pitch;
  animFn = dt => { t += dt; const k = Math.min(1, t / 2.6), q = k * k * (3 - 2 * k); cam.a = a0 + d * q; cam.pitch = p0 + (PH * .4 - p0) * q; cam.h = L.h - Math.max(0, t - 2) * .12; };
  toast('……月が、きれいだ。', 4); heartbeat(.6); setTimeout(() => { if (scene === 'level14') l14Howl(0, .3); }, 2400); setTimeout(() => { if (scene === 'level14') fadeTo(1, 1.8); }, 3400);
  setTimeout(() => {
    if (scene !== 'level14' || l14 !== L) return; animFn = null; fxFilter = ''; moveMul = 1; unlockMouse();
    showMsg('<div>SIGNAL LOST</div><div class="jp">吠えているのが自分の声だと、もう気づいていなかった。<br>テープは、月を映したまま途切れている。</div><div class="k">PRESS ENTER</div>', () => MP.active ? enterLevel14('rewind') : backToTitle());
  }, 5400);
}
