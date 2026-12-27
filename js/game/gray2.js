// ---------- TH3 SH4DY GR3Y（2）：1One（屋敷）と 2Two（雪の森） ----------
// ================= 1One =================
// 主は、はじめは歩いて追ってくる。長くいるか、傷つけると、形を失って速くなる。火かき棒で倒せる。板の扉は、開かないが、壊せる
GR_BUILD.one = grOne;
GR_IN.one = (L, w) => {
  const M = L.man = { x: w.master[0], y: w.master[1], a: 0, ph: 0, f: 0, st: 'wait', t: 0, hp: 5, stun: 0, say: 6, fall: 0 }; w.parts.push(M.p = { x: M.x, y: M.y, r: 1.2, far: 24, dyn: t => gr1Man(M, t) }); w.gk = 1; w.sprites.push(M.s = { x: M.x, y: M.y, use: 'grman', hidden: true, r: 0 });
  if (L.how === 'zero') { let t = 0; cam.h = 1.05; animFn = dt => { t += dt; cam.h = Math.max(.5, 1.05 - t * t * 2.2); if (t > .55) { cam.h = .5 + Math.exp(-(t - .55) * 5) * Math.sin((t - .55) * 16) * -.12; if (t > 1.6) { cam.h = .5; animFn = null; } } }; setTimeout(() => grOn(L) && (noiseHit(.4, 'lowpass', 140, 1, .8, .004), rustle()), 520); }
  setTimeout(() => { if (grOn(L, 'one') && !L.busy) grTell(L.how === 'rewind' ? '……テープはここから続いている。どこかの、屋敷の広間だ。' : '泥を抜けて、床に落ちた。……どこかの、屋敷の広間だ。家具の形が、おかしい。', 6); }, 1500);
};
const gr1Cell = v => Math.floor(v * 3);
function gr1Walk(M, w, L, sp, dt) {
  if ((L.flowT = (L.flowT || 0) - dt) < 0) { L.flowT = .3; let x = gr1Cell(cam.x), y = gr1Cell(cam.y); const n = w.nav; if (n.map[y * n.MW + x]) { let b = 9; const X = x, Y = y; for (let j = -2; j < 3; j++) for (let i = -2; i < 3; i++) if (!n.map[(Y + j) * n.MW + X + i] && Math.hypot(i, j) < b) { b = Math.hypot(i, j); x = X + i; y = Y + j; } } L.flow = bfs(n, x, y); }
  const n = w.nav, cx = gr1Cell(M.x), cy = gr1Cell(M.y), F = L.flow; if (!F) return; let b = F[cy * n.MW + cx], tx = cam.x, ty = cam.y; if (b < 0) b = 9999; if (b > 2) { for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const q = F[(cy + j) * n.MW + cx + i]; if (q >= 0 && q < b && (!i || !j || (F[cy * n.MW + cx + i] >= 0 && F[(cy + j) * n.MW + cx] >= 0))) { b = q; tx = (cx + i + .5) / 3; ty = (cy + j + .5) / 3; } } }
  const a = Math.atan2(ty - M.y, tx - M.x), d = Math.hypot(ty - M.y, tx - M.x), v = Math.min(sp * dt, d); M.x += Math.cos(a) * v; M.y += Math.sin(a) * v; M.a = z01Turn(M.a, a, dt * 6); M.ph += v * 11; if (Math.floor(M.ph / Math.PI) !== M.pk) { M.pk = Math.floor(M.ph / Math.PI); const D = Math.hypot(cam.x - M.x, cam.y - M.y); if (D < 9) noiseHit(.12, 'lowpass', 170, 2, .34 * (1 - D / 10), .004); }
}
GR_UP.one = {
  any(dt, L, w) { const M = L.man; M.p.x = M.s.x = M.x; M.p.y = M.s.y = M.y; if (M.st === 'dead') M.fall = Math.min(1, M.fall + dt * 1.6); else if (M.st === 'form') M.f = Math.min(1, M.f + dt * .7); w.shady.wob = Math.max(0, w.shady.wob - dt * 1.4); w.shady.tear = Math.max(M.st === 'dead' ? Math.min(.9, M.t * .006) * (Math.sin(L.t * .9) > .2 ? 1 : 0) : 0, w.shady.tear - dt); },
  run(dt, L, w) {
    const M = L.man, d = Math.hypot(cam.x - M.x, cam.y - M.y); M.t += dt; M.stun -= dt; L.swing = Math.max(0, (L.swing || 0) - dt);
    // 形の合っていない家具に触れると、体のほうが曲がる
    if (w.touch && w.touch.glitch) { w.shady.wob = Math.max(w.shady.wob, 1.6); if (L.hitT <= 0 && grHurt(.2, L.msg.tw ? '' : '腕が、家具の形に引っぱられて曲がった。……触れてはいけない。', '指の数を数えなおすうちに、自分の輪郭が分からなくなった。<br>……家具が、ひとつ増えている。')) return true; L.msg.tw = 1; w.touch = null; }
    if ((L.amb -= dt) < 0) { L.amb = 5 + Math.random() * 6; const r = Math.random(); if (r < .5) noiseHit(.5, 'bandpass', 380 + Math.random() * 300, 14, .1, .08); else if (r < .8) noiseHit(2.6, 'lowpass', 240, 1, .05, .9); else blip(66, 1.6, 'sine', .1); }
    if (M.st === 'wait') { if (L.t > 11) { M.st = 'walk'; M.t = 0; thump(); grSay('come', 'どこかの部屋で、扉の閉まる音がした。……かたい靴の音が、近づいてくる。', 5); } return false; }
    if (M.st === 'dead') { w.gk = Math.min(3.4, 1 + M.t * .02); if (M.t > 6) grSay('dead2', '主が動かなくなってから、家の乱れが、だんだんひどくなっている。……長くはいられない。', 5); return false; }
    if (M.st === 'form') { w.gk = 2.4; w.shady.tear = Math.max(w.shady.tear, Math.sin(L.t * 2.3) > .6 ? .5 : 0); if (M.t > 1.7) { M.st = 'hunt'; M.t = 0; } return false; }
    if (M.stun < 0) gr1Walk(M, w, L, M.st === 'hunt' ? 1.5 : .72, dt);
    if (d < 5 && pfClear(M.x, M.y, cam.x, cam.y)) grSay('see', '中折れ帽に、長い外套。書類かばんを提げた、大きな影だ。……ゆっくり、まっすぐに来る。', 5);
    if (d < 7 && (M.say -= dt) < 0) { M.say = 7 + Math.random() * 5; const l = M.st === 'hunt' ? ['「不法侵入、不法、侵入、ふほう、しんにゅう」', '「わたしの、いえだ」'] : ['「不法侵入だ」', '「ここは、私の家だ。……不法侵入だ」', '「扉は開かない。私が、閉めている」']; for (let k = 0; k < 6; k++) setTimeout(() => grOn(L) && blip(62 + Math.random() * 20, .1, 'sawtooth', .07), k * 120); grTell(l[Math.random() * l.length | 0], 3); }
    if ((L.beat -= dt) < 0) { L.beat = .5 + d * .1; if (d < 6) heartbeat(.3); }
    if (M.st === 'walk' && M.t > 130) gr1Form(L, w);
    if (d < .5 && M.stun < 0) { const a = Math.atan2(cam.y - M.y, cam.x - M.x); if (M.st === 'hunt') { if (!cheat.god) { grDead('たくさんの腕が、家のあちこちから伸びた。<br>……「不法侵入」という声だけが、部屋ごとに、ちがう高さで続いている。'); return true; } } else { M.stun = 1.6; for (let k = 0; k < 8; k++) if (!blockedAt(cam.x + Math.cos(a) * .12, cam.y + Math.sin(a) * .12)) { cam.x += Math.cos(a) * .12; cam.y += Math.sin(a) * .12; } if (grHurt(.36, '冷たい手に、肩をつかまれた。……すごい力で、押しのけられる。', '「不法侵入だ」<br>……帽子の下には、何も無かった。')) return true; } }
    return false;
  } };
function gr1Form(L, w) { const M = L.man; if (M.st === 'form' || M.st === 'hunt' || M.st === 'dead') return; M.st = 'form'; M.t = 0; L.quiet = 0; w.shady.wob = 2; doGlitch(1); if (typeof growl === 'function') growl(); noiseHit(1.6, 'bandpass', 300, 5, .4, .2); grTell('外套が、内側から破れた。……腕が、何本も。目が、いくつも。', 4); }
SPRITE_LABEL.grpoker = () => grOk('one') && !grL.poker ? '[E] 火かき棒を取る' : '';
SPRITE_USE.grpoker = s => { if (!grOk('one') || grL.poker) return; grL.poker = 1; gray.poker.hidden = true; s.use = null; noiseHit(.5, 'bandpass', 3200, 22, .16, .004); grTell('鉄の火かき棒だ。重い。……扉の板なら、これで割れそうだ。', 4.5); };
SPRITE_LABEL.grman = () => { const L = grL; return grOk('one') && L.poker && !(L.swing > 0) && L.man.st !== 'dead' && L.man.st !== 'form' && L.man.st !== 'wait' ? '[E] 火かき棒で殴る' : ''; };
SPRITE_USE.grman = () => {
  const L = grL, M = L.man, w = gray; if (!SPRITE_LABEL.grman()) return; L.swing = .75; noiseHit(.16, 'bandpass', 900, 1.2, .3, .02); setTimeout(() => grOn(L) && (thump(), noiseHit(.12, 'lowpass', 500, 2, .5, .003)), 120); camKick(); M.hp--; M.stun = 1.5; const a = Math.atan2(M.y - cam.y, M.x - cam.x); for (let k = 0; k < 8; k++) { const x = M.x + Math.cos(a) * .1, y = M.y + Math.sin(a) * .1, n = w.nav; if (!n.map[gr1Cell(y) * n.MW + gr1Cell(x)]) { M.x = x; M.y = y; } }
  if (M.hp <= 0) { M.st = 'dead'; M.t = 0; M.s.use = null; M.f = 0; L.quiet = 0; doGlitch(.8); noiseHit(1.2, 'lowpass', 120, 1, .7, .02); grTell('帽子が落ちて、外套が崩れた。……もう、だれの声もしない。それでも、扉は開かない。', 5.5); } else if (M.hp <= 3) gr1Form(L, w); else grTell('手ごたえが、布だけのように軽い。……よろめいた。', 2.6);
};
// 殴った手ごたえ。画面を少し揺らす
function camKick() { cam.pitch += 9; setTimeout(() => { if (scene === 'gray') cam.pitch -= 9; }, 110); padRumble(.5, .3, .12); }
SPRITE_LABEL.grdoor1 = s => { const L = grL; if (!grOk('one') || L.swing > 0) return ''; return s.d.hp <= 0 ? '[E] 光の中へ出る' : L.poker ? '[E] 火かき棒で板を割る' : '[E] 扉を開けようとする'; };
SPRITE_USE.grdoor1 = s => {
  const L = grL, d = s.d; if (!SPRITE_LABEL.grdoor1(s)) return; if (d.hp <= 0) return grGo('two', '目が開けられないほどの、白い光だ。……熱い。', '#fff', 1.1);
  if (!L.poker) { L.swing = .7; noiseHit(.2, 'bandpass', 500, 6, .3, .01); setTimeout(() => grOn(L) && thump(), 160); d.push = (d.push || 0) + 1; if (d.push % 4 === 0) { d.hp--; gr1Crack(d); } return grTell(d.push === 1 ? 'びくともしない。向こうから、だれかが押さえているようだ。……道具があれば、板を割れるかもしれない。' : d.push % 4 === 0 ? '体当たりで、板が 1 枚、折れた。' : '体ごと、扉にぶつかる。', 3.4); }
  L.swing = .6; camKick(); noiseHit(.14, 'bandpass', 1300, 1.4, .4, .003); noiseHit(.25, 'lowpass', 340, 1, .6, .003); d.hp--; gr1Crack(d); if (d.hp <= 0) grTell('最後の板が割れた。……向こうは、まっ白だ。', 4); else grSay('ck', '板が割れて、白い光がもれてくる。', 3);
};
function gr1Crack(d) { d.p.q = d.make(6 - d.hp); staticBurst(.06, .06); }

// ================= 2Two =================
// 太陽の下にいると、暑さがたまる。天幕の中で冷やす。羽のある人に頼むと、地面を抜けて、次へ連れていってくれる
GR_BUILD.two = grTwo;
GR_IN.two = (L, w) => { L.heat = .1; setTimeout(() => { if (grOn(L, 'two') && !L.busy) grTell(L.how === 'rewind' ? '……テープはここから続いている。溶けない雪の、森の中だ。' : L.how === 'three' ? '時計の中を抜けると、また、雪の森だった。……さっきと、同じ天幕がある。' : '雪の森だ。……それなのに、焼けるように暑い。雪は、少しも溶けていない。', 6); }, 1500); };
const gr2Rnd = (S, x, y, r) => { for (let k = 0; k < 80; k++) { const a = Math.random() * 6.283, X = grMod(x + Math.cos(a) * r), Y = grMod(y + Math.sin(a) * r); if (!grHit(S, X, Y, .4)) return [X, Y]; } return [grMod(x + r), grMod(y)]; };
GR_UP.two = {
  any(dt, L, w) { const S = w.shady; for (const A of S.angels) { A.t += dt; if (A.st === 'fly') { A.z += dt * (1 + A.t * 1.6); if (A.z > 6) { A.st = 'away'; A.t = 0; A.z = 99; } } else if (A.st === 'away' && A.t > 9) { [A.x, A.y] = gr2Rnd(S, grMod(cam.x), grMod(cam.y), 13); A.z = 0; A.st = 'stand'; } else if (A.st === 'ash') { A.ash += dt * .3; if (A.ash > 1.1) { A.st = 'gone'; A.t = 0; } } else if (A.st === 'gone' && A.t > 25 && S.angels.every(q => q.st === 'gone')) { A.st = 'stand'; A.ash = 0; A.told = 0; A.hurt = 0; A.name = '私が戻ってはならない所に私は戻ってしまった'; [A.x, A.y] = gr2Rnd(S, grMod(cam.x), grMod(cam.y), 14); } A.use.X = A.x; A.use.Y = A.y; A.use.gone = A.st !== 'stand'; } },
  run(dt, L, w) {
    const S = w.shady, camp = L.camp = S.camps.some(c => grD(c)[2] < 1.35), d0 = Math.min(...S.camps.map(c => grD(c)[2])); L.heat = Math.max(0, Math.min(1.02, L.heat + dt * (camp ? -.16 : .0085 + Math.max(0, L.sp - 1.4) * .004))); const h = L.heat; moveMul = h > .7 ? .82 : 1; fxFilter = settings.calm ? '' : `brightness(${(1 + Math.max(0, h - .3) * .75).toFixed(2)}) blur(${(Math.max(0, h - .6) * 2.2).toFixed(1)}px)`;
    if (!cheat.god && h > 1) { grDead('雪の上に、ひざをついた。冷たくない。<br>……白い光が、まぶたの裏まで入ってくる。'); return true; }
    if (h > .45) grSay('h1', '汗が止まらない。まぶしくて、目を開けていられない。……雪なのに、触ると熱い。', 5); if (h > .72) grSay('h2', '頭が割れそうだ。……日陰。どこか、冷えた所へ。', 4); if (camp && h > .3) grSay('cp', '天幕の中は、別の場所のように冷えている。……太陽の電気で、機械が動いている。', 5);
    if ((L.beat -= dt) < 0) { L.beat = 1.4 - h * .8; if (h > .6) heartbeat(.2 * h); } if ((L.amb -= dt) < 0) { L.amb = 3.4; noiseHit(4.4, 'bandpass', camp ? 240 : 3400, camp ? 4 : .6, camp ? .1 : .018, 1); }
    if (d0 < 12 && !camp) grSay('see', '木のあいだに、天幕が見える。脇に、黒い板が立っている。', 4);
    for (const A of S.angels) { if (A.st !== 'stand') continue; const [dx, dy, d] = grD(A); A.a = z01Turn(A.a, d < 7 ? Math.atan2(-dy, -dx) : A.a, dt * 1.6); if (d < 9) grSay('an', '黒い翼と、黒い角のある人が、雪の中に立っている。……こちらを見ている。走って近づかないほうがいい。', 6); if (d < 5 && L.sp > 1.75) { A.st = 'fly'; A.t = 0; noiseHit(.9, 'bandpass', 420, 1, .4, .06); grTell('驚かせてしまった。黒い翼が開いて、枝のあいだへ消えていく。', 4); } } return false;
  } };
SPRITE_LABEL.grcool = () => grOk('two') ? '[E] 冷たい風にあたる' : '';
SPRITE_USE.grcool = () => { if (!grOk('two')) return; grL.heat = Math.min(grL.heat, .02); noiseHit(1.6, 'bandpass', 1200, 1, .14, .2); grTell('霜のついた箱から、白い冷気が出ている。……頭が、はっきりしてきた。', 3.6); };
SPRITE_LABEL.grbox2 = s => grOk('two') && !s.n ? '[E] 木箱を開ける' : '';
SPRITE_USE.grbox2 = s => { if (!grOk('two') || s.n) return; s.n = 1; const L = grL; L.bx = (L.bx || 0) + 1; rustle(); addBattery(1); grTell(L.bx === 1 ? '電池と、折りたたんだ紙。「時計の海に落ちたら、針を見ろ。逆に回っている時計だけが、先へ進む」' : '電池だ。ライトの電池を、入れ替えた。', 6); };
SPRITE_LABEL.grangel = s => grOk('two') && s.A.st === 'stand' ? '[E] 羽のある人に話しかける' : '';
SPRITE_USE.grangel = async s => {
  const L = grL, A = s.A, nm = '羽のある人'; if (!SPRITE_LABEL.grangel(s)) return; A.st = 'talk'; const on = () => grOn(L, 'two') && TALK.on; talkOpen(); let i = 0; await say(nm, A.told ? '……まだ、いたの。' : ['……あなたも、入ってきたの。この白い所へ。', '……撃たないで。もう、穴はじゅうぶんあるから。', '……その靴で、雪を踏む音。人の音。久しぶりに聞いた。', '……だれの言葉でも、話せる。あなたの言葉でも。'][A.k]); A.told = 1;
  while (on()) {
    i = await ask(['あなたは、だれ？', 'ここは、どこ？', '「地下室」から来た', '下へ行きたい'], nm, '……なに？'); if (!on()) break;
    if (i === 0) { await say(nm, `名前は、「${A.name}」。`); await say(nm, '名前は、したことに付く。……前は、別の名前だった。角も、翼も無かった。'); await say(nm, 'わたしは、陰った。'); }
    else if (i === 1) { await say(nm, '太陽が、近すぎる所。雪は、雪のかたちをした、別のもの。'); await say(nm, '彼が、聞いている。……全ての彼らが、見ている。'); await say(nm, '下には、時計の海がある。針が逆に回る時計だけが、もっと下へつながっている。ほかの時計は、ここへ戻る。'); }
    else if (i === 2) {
      noiseHit(1.2, 'lowpass', 200, 1, .3, .1); await say(nm, ['地下室は、駄目だ。', '戻さないで。……戻さないで。', 'そこは、わたしが死んだところだ。', '地下室。……地下室。地下室。'][A.k], ''); await say(nm, '私は地下室に入り、私は彼を見て、彼は私を変えて、私は陰り、現実は崩れ落ちた。', ''); if (!on()) break; talkClose(); A.st = 'ash'; A.ash = 0; A.t = 0; noiseHit(3.4, 'highpass', 2400, .6, .16, .4); L.quiet = 0; grTell('陰りゆく灰の中へと消えてゆく。', 5); return;
    } else { await say(nm, '下。……止めても、行くのでしょう。'); await say(nm, '目を閉じて。息を、止めて。'); if (!on()) break; talkClose(); return gr2Lift(L, A); }
  }
  if (A.st === 'talk') A.st = 'stand';
};
// 抱えて飛び上がり、そのまま地面を突き抜ける
function gr2Lift(L, A) {
  L.busy = true; state = 'transition'; A.st = 'lift'; setPrompt(''); let t = 0, z = 0; for (let k = 0; k < 7; k++) setTimeout(() => grOn(L, 'two') && noiseHit(.5, 'bandpass', 320, 1, .42, .08), 200 + k * 430); const [dx, dy] = grD(A); A.x = grMod(cam.x + dx * .4); A.y = grMod(cam.y + dy * .4);
  animFn = dt => { t += dt; const up = t < 2.7; z = up ? 3.2 * (1 - Math.cos(Math.min(1, t / 2.7) * 3.1416)) / 2 : Math.max(-.45, z - dt * (t - 2.7) * 13); cam.h = .5 + z; A.z = z; cam.pitch += ((up ? -PH * .1 : -PH * .42) - cam.pitch) * dt * 3; if (!up) cam.a += dt * 1.6; };
  toast('腕の下に、冷たい手が入った。……足が、雪から離れる。', 3.6); setTimeout(() => { if (grOn(L, 'two')) { doGlitch(1); noiseHit(.7, 'lowpass', 200, 1, .8, .004); } }, 3600); setTimeout(() => { if (grOn(L, 'two')) { L.busy = false; grGo('three', '', '#000', .25); } }, 3700);
}
