// ---------- Level 43η（裏裏路地） ----------
// ・建物のすき間の路地が、どこまでも入り組んでいる屋外。厚い雲。時間帯は場所ごとに決まっている（朝・夕方・夜）。危険度 4/5
// ・危険なもの：動いている室外機（熱風）・赤い落書き（渦と目は見続けると、門と扉は近づくと）・水たまり（夜には底なし、硝酸や水銀も）
// ・いるもの：会社員のような存在 3（無害）・笑顔だけの女性 1 と案山子 2（音を立てると瓦を落とす）・画材を持つ者 1 と武器を持つ者 2（縄張りから出ない）・鳥の群れ 5（広場に長くいると降りてくる）・まれに猫
// ・落ちているもの：箱（水・食べ物・電池）・読めない雑誌・場所の変わるチョークの絵・紙飛行機（夕方）
// ・入口：Level 8η のひび割れた通路（js/world/level8nmap.js）。42η・569η を作ったら、そこからも来られるようにする
// ・出口：主要道へ出る隙間 → 拡張都市 η ／ 大きな段ボール → 📦η ／ 公園のベンチで眠る → 176η
//   行き先を作ると現れる：隙間 → 339η・段ボールの寝床 → 17η・雷鳴のときの壁のひび → 113η・病院の裏口 → 44η・屋上のはしごと空の歪み → 995η・灰の缶のある室外機 → UNDERGROUND η
let level43n = null, l43n = null;
const N43_OUT = { gap: 'The Backrooms Expansion City η', gap2: 'Level 339 η', big: 'Level 📦 η', bench: 'Level 176 η', bed: 'Level 17 η', crack: 'Level 113 η', hosp: 'Level 44 η', rung: 'Level 995 η', ash: 'Level UNDERGROUND η', dine: 'Level 6.1 η' };
const n43On = L => scene === 'level43n' && l43n === L, n43X = () => cam.x - YD.M, n43Y = () => cam.y - YD.M, n43D = o => Math.hypot(ydW(o.x - n43X()), ydW(o.y - n43Y())), n43Ang = o => Math.atan2(ydW(o.y - n43Y()), ydW(o.x - n43X()));
const n43Later = (L, ms, f) => setTimeout(() => { if (n43On(L)) f(); }, ms), n43Say = (id, s, sec = 5) => { const L = l43n; if (L.msg[id] || L.quiet > L.t) return false; L.msg[id] = 1; L.quiet = L.t + sec + 1.5; toast(s, sec); return true; }, n43Note = (s, sec = 4) => { const L = l43n; L.quiet = L.t + sec + 1; toast(s, sec); };
const n43Turn = (b, a, k) => { b.a += Math.atan2(Math.sin(a - b.a), Math.cos(a - b.a)) * k; }, n43Cell = (x, y) => (Math.floor(ydB(y)) & 63) * 64 + (Math.floor(ydB(x)) & 63);

function enterLevel43n(how) {
  const w = buildLevel43n(levelSeed()); w.seed = lastSeed; level43n = w; world = w; scene = 'level43n'; animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1; vlight.on = false;
  const L = l43n = { how, t: 0, msg: {}, quiet: 0, walk: 0, busy: false, hp: 3, hurtT: 0, rest: 0, mind: 0, whis: 0, amb: 0, hum: 0, storm: 22 + Math.random() * 25, roar: 0, zone: w.zoneAt(w.spawn.x - YD.M, w.spawn.y - YD.M), sink: 0, mash: 0, held: null, key: 0, planeT: 14, open: 0, birdT: 0, chalkT: 6, voice: 8, got: {}, hot: 0, acid: 0, noise: 0 };
  w.blockFn = n43Block; w.wrapP = N43.P; setLevelName('LEVEL 43η'); saveProgress('level43n'); placePlayer(w.spawn); cam.h = w.eye; L.px = cam.x; L.py = cam.y; n43Fog(w); alGroundMap(w); n43Folk(L, w);
  alBake(w, w.props.map(p => [n43D(p), p]).filter(e => e[0] < 13).sort((a, b) => a[0] - b[0]), 700); if (humGain) humGain.gain.setTargetAtTime(0, actx.currentTime, .5);
  state = 'transition'; doGlitch(.3); fadeTo(0, 2.2); setTimeout(() => { if (n43On(L) && state === 'transition' && !L.busy) state = 'game'; }, 1000);
  const m = { l8n: '通路のひび割れを抜けると、外だった。……建物と建物の、すき間だ。振り返っても、もう、壁しかない。', rewind: '……テープはここから続いている。建物と建物の、すき間だ。' };
  setTimeout(() => { if (n43On(L)) { L.quiet = L.t + 7; toast(m[how] || '建物と建物の、すき間に立っている。……細く切り取られた空を、厚い雲が流れていく。', 5.5); } }, 1700);
}
function n43Fog(w) { const E = alTone(w, n43X(), n43Y()); for (let j = 0; j < 3; j++) w.fog[j] = (E.bot[j] * .6 + E.S[j] * 40) * .8 * (1 + (w.flash || 0)); }
function n43Block(x, y) { const w = level43n, X = x - YD.M, Y = y - YD.M; if (w.hAt(X, Y) > .12) return true; for (let k = 0; k < 8; k++) if (w.hAt(X + Math.cos(k * .7854) * .16, Y + Math.sin(k * .7854) * .16) > .12) return true; return false; }
function n43Step() { const w = level43n, L = l43n; if (w && L && L.inPud) { noiseHit(.16, 'bandpass', 900 + Math.random() * 500, 1.4, .2, .01); noiseHit(.2, 'highpass', 2400, .8, .05, .02); return; } noiseHit(.07, 'lowpass', 300, 1, .24); noiseHit(.05, 'bandpass', 1700 + Math.random() * 500, 1.4, .07); if (Math.random() < .5) noiseHit(.16, 'bandpass', 1100, 3, .02, .06); }

function updateLevel43n(dt) {
  const L = l43n, w = level43n; if (!L || !w) return; L.t += dt; w.t = L.t; const play = state === 'game' && !L.busy;
  const { M, P } = YD; for (const k of ['x', 'y']) { const p = 'p' + k; if (cam[k] < M) { cam[k] += P; L[p] += P; } else if (cam[k] >= M + P) { cam[k] -= P; L[p] -= P; } }
  const mv = Math.hypot(cam.x - L.px, cam.y - L.py); L.walk += mv; L.px = cam.x; L.py = cam.y; n43Fog(w); n43Storm(dt); n43Sound(dt); n43Chalk(dt); n43Fly(dt, play);
  // 立てている音：0 しゃがむ・止まる / 1 歩く / 2 走る
  const sp = dt > 0 ? mv / dt : 0; L.noise += ((sp < .2 || GEST.low ? 0 : sp > 1.7 ? 2 : 1) - L.noise) * (1 - Math.exp(-dt * 6)); n43Men(dt, play); n43Woman(dt, play); n43Scare(dt, play); n43Gang(dt, play); n43Birds(dt, play); n43Cat(dt, play); if (state !== 'game') return;
  cam.h += (w.eye - L.sink * .3 - cam.h) * (1 - Math.exp(-dt * 10)); L.hurtT = Math.max(0, L.hurtT - dt); if (L.hp < 3 && (L.rest += dt) > 60) { L.rest = 0; L.hp++; } if (!L.held) moveMul = L.hp < 2 ? .85 : 1; if (L.busy) return;
  const X = n43X(), Y = n43Y(), z = w.zoneAt(X, Y); if (z !== L.zone && L.quiet < L.t) { L.zone = z; const s = ['角の先は、朝だった。……空は、同じ厚い雲だ。', '角を曲がると、夕方だった。壁が、だいだい色に染まっている。', '一歩先は、夜だった。……時計は、進んでいない。'][z]; if (!L.msg['z' + z]) { L.msg['z' + z] = 1; n43Note(s, 4.5); } }
  if (L.walk > 14) n43Say('look', 'シャッターも、扉も、固く閉まっている。……すき間からのぞくと、中は、ごみの山だった。', 5); if (L.walk > 70) n43Say('far', 'どの角を曲がっても、また、別の路地がある。……大きな通りの音だけが、どこかから聞こえる。', 5);
  n43Hot(dt, X, Y); n43Graf(dt, X, Y); n43Pud(dt, X, Y); if (L.busy || state !== 'game') return;
  for (const g of w.gaps) if (n43D(g) < 3.4) n43Say('gap', '壁のすき間から、白い光がもれている。……車の音と、人の声がする。大きな通りだ。', 5); if (Math.hypot(ydW(w.park.x + 1.6 - X), ydW(w.park.y + 2 - Y)) < 3) n43Say('park', '小さな公園だ。ぶらんこが、風も無いのに、少しだけ揺れている。', 4.5); if (n43Stain(X, Y)) n43Say('blood', '乾いた血だ。……引きずった跡が、壁の前で、途切れている。', 5);
  setPrompt(L.held ? '' : useLabel());
}
const n43Stain = (X, Y) => !BLOOD.off && level43n.props.some(p => p.kind === 'n43gd' && p.tx.blood && Math.abs(ydW(p.x - X)) < 1.1 && Math.abs(ydW(p.y - Y)) < 1.1);
// ================= けが・終わり =================
function n43Hurt(end, text, o = {}) { const L = l43n; if (cheat.god || L.hurtT > 0 || L.busy) return false; L.hurtT = o.t || 2.2; L.hp--; L.rest = 0; doGlitch(.5); noiseHit(.22, 'lowpass', 240, 1, .6, .004); padRumble(.6, .4, .25); if (!o.soft) cam.pitch = -PH * .16; if (L.hp <= 0) n43End(end); else if (text) n43Note(text, 3.5); return true; }
function n43End(jp) { const L = l43n; if (L.busy) return; L.busy = true; L.held = null; state = 'transition'; setPrompt(''); doGlitch(1); staticBurst(1.2, .2); fadeTo(1, 1.6); n43Later(L, 2300, () => { n43Clean(); unlockMouse(); showMsg(`<div>SIGNAL LOST</div><div class="jp">${jp}</div><div class="k">PRESS ENTER</div>`, () => MP.active ? enterLevel43n('rewind') : backToTitle()); }); }
function n43Clean() { animFn = null; moveMul = 1; fxFilter = ''; lightLevel = 1; cam.zoom = cam.tzoom = 1; cam.pitch = 0; }
// ---- 動いている室外機 ----
function n43Hot(dt, X, Y) {
  const L = l43n, w = level43n; let near = null, nd = 9; for (const o of w.acs) { if (!o.on) continue; const d = n43D(o); if (d < nd) { nd = d; near = o; } } L.ac = near; L.acD = nd; if (!near) return; const dx = ydW(X - near.x), dy = ydW(Y - near.y), f = dx * near.n[0] + dy * near.n[1], s = Math.abs(-dx * near.n[1] + dy * near.n[0]);
  if (nd < 2.3) n43Say('ac', '室外機が、動いている。……前の空気が、ゆらいで見える。熱い。\n羽根が回っているものの前は、避けるか、一気に走り抜けたほうがいい。', 6); if (f > 0 && f < 1.02 && s < .36) { L.hot += dt; fxFilter = 'brightness(1.12) sepia(.25) saturate(1.3)'; if (L.hot > .44) { noiseHit(.5, 'highpass', 2600, .7, .16, .02); if (n43Hurt('息を吸うたびに、喉が焼ける。……テープの最後には、羽根の回る音だけが入っている。', '熱い！ 焼けた鉄の前に、立っているようだ。', { t: 1, soft: true })) L.hot = 0; } } else { if (L.hot > 0) fxFilter = ''; L.hot = 0; }
}
// ---- 赤い落書き ----
function n43Graf(dt, X, Y) {
  const L = l43n, w = level43n, c = Math.cos(cam.a), s = Math.sin(cam.a); let gaze = null;
  for (const g of w.graf) {
    const dx = ydW(g.x - X), dy = ydW(g.y - Y), d = Math.hypot(dx, dy); if (d > 3.4) { g.p = 0; continue; } const f = -(dx * g.n[0] + dy * g.n[1]), l = Math.abs(-dx * g.n[1] + dy * g.n[0]), see = (dx * c + dy * s) / d;
    if (g.kd === 'mind') { if (f > .1 && d < 3.1 && see > .86) gaze = g; }
    else if (g.kd === 'pull') { if (d < 2.4 && f > .1 && see > .6) n43Say('pull', '赤い塗料で、' + (g.g === 'gate' ? '鳥居' : '扉') + 'のような絵が描いてある。……絵の奥から、風が吹いてくる。近寄らないほうがいい。', 5.5); if (f > 0 && f < .66 && l < .42 && !cheat.god) { const k0 = g.p; g.p += dt / 2.2; const v = Math.min(.95, .25 + g.p * .8) * dt; for (const [mx, my] of [[-g.n[0] * v, 0], [0, -g.n[1] * v]]) if (!blockedAt(cam.x + mx, cam.y + my)) { cam.x += mx; cam.y += my; L.px = cam.x; L.py = cam.y; } if (k0 < .25 && g.p >= .25) { n43Note('壁の中へ、引かれている。……離れるんだ。', 2.6); noiseHit(1.6, 'lowpass', 130, 2, .5, .3); padRumble(.3, .6, .8); } if (g.p > .5) fxFilter = `brightness(${(1.15 - g.p * .7).toFixed(2)}) saturate(1.5)`; if (g.p >= 1) return n43End('壁に描かれた赤い門の中へ、カメラごと、引きずり込まれていく。<br>……翌日、その壁には、人の形の絵が、一つ増えていた。'); } else if (g.p > 0) { g.p = Math.max(0, g.p - dt * .7); if (g.p === 0) fxFilter = ''; } }
  }
  if (gaze) { n43Say('mind', '赤い落書きだ。……意味は、わからない。わからないのに、目が離せない。', 4.5); L.mind = Math.min(1, L.mind + dt * (cheat.god ? 0 : .17)); } else L.mind = Math.max(0, L.mind - dt * .1);
  if (L.mind > .02) { fxFilter = `saturate(${(1 + L.mind * .9).toFixed(2)}) hue-rotate(${(-L.mind * 14).toFixed(1)}deg) contrast(${(1 + L.mind * .25).toFixed(2)})`; if ((L.whis -= dt) < 0) { L.whis = 1.5 - L.mind; noiseHit(.7, 'bandpass', 1500 + Math.random() * 900, 5, .08 + L.mind * .14, .2); if (L.mind > .5) { heartbeat(.2); cap('耳元のささやき声'); } } if (L.mind > .55) n43Say('mind2', '頭の中に、知らない言葉が流れこんでくる。……目を、そらせ。', 3.5); if (L.mind >= 1) { L.mind = .45; n43Hurt('同じ記号を、指で、何度もなぞっている。……画面の外で、だれかが笑っている。', '一瞬、自分の名前が、思い出せなかった。', { soft: true }); } L.wasM = true; } else if (L.wasM) { L.wasM = false; fxFilter = ''; }
}
// ---- 水たまり ----
function n43Pud(dt, X, Y) {
  const L = l43n, w = level43n; if (L.held) return n43Sink(dt); let p = null; for (const q of w.puds) if (Math.hypot(ydW(q.x - X), ydW(q.y - Y)) < q.r * .92) { p = q; break; } L.inPud = !!p; if (!p) { L.acid = 0; return; }
  if (p.kd === 'deep' && !cheat.god && Math.hypot(ydW(p.x - X), ydW(p.y - Y)) < p.r * .7) { L.held = p; L.sink = .05; L.mash = 0; L.key = 0; moveMul = 0; noiseHit(.6, 'lowpass', 500, 1, .6, .01); noiseHit(.8, 'bandpass', 900, 1.5, .25, .05); padRumble(.8, .5, .4); L.msg.deep = 1; return n43Note(n43Touch() ? '底が、無い！ 足が沈んでいく。……スティックを、いろいろな向きに倒し続けろ！' : '底が、無い！ 足が沈んでいく。……移動キーを、何度も押してもがけ！', 4); }
  if (p.kd === 'acid') { if ((L.acid += dt) > .35 && n43Hurt('靴の底が、溶けている。……水たまりの色を、よく見るべきだった。', '靴の底から、煙が上がった。……水では、ない！', { t: 1.5 })) { noiseHit(1.2, 'highpass', 3400, .8, .2, .02); L.acid = 0; } } else if (p.kd === 'merc') { L.acid += dt; n43Say('merc', '水銀だ。……鏡のような面に、自分ではない顔が映っている。', 4.5); if (L.acid > 3 && n43Hurt('銀色の面に、顔を近づけすぎた。……映像が、少しずつ、ぼやけていく。', '頭が、重い。……この蒸気は、吸ってはいけない。', { soft: true })) L.acid = 0; }
}
const n43Touch = () => document.body.classList.contains('touch') || matchMedia('(pointer: coarse)').matches;
function n43Sink(dt) {
  const L = l43n, f = (keys.KeyW || keys.ArrowUp ? 1 : 0) + (keys.KeyS || keys.ArrowDown ? 2 : 0) + (keys.KeyA ? 4 : 0) + (keys.KeyD ? 8 : 0), m = Math.hypot(touchMove.x, touchMove.y), k = f || (m > .4 ? 16 + (Math.round(Math.atan2(touchMove.y, touchMove.x) / 1.5708) & 3) : 0); moveMul = 0;
  if (k !== L.key) { if (k) { L.mash += .085; noiseHit(.2, 'bandpass', 700 + Math.random() * 500, 1.5, .25, .01); cam.pitch += (Math.random() - .5) * PH * .05; } L.key = k; } else if (k) L.mash += dt * .13; L.sink += dt * .125;   // 押し続けるだけでも、少しずつ抜けられる
  fxFilter = `brightness(${(1 - L.sink * .5).toFixed(2)})`; if (L.mash >= 1) { const p = L.held; L.held = null; L.sink = 0; L.key = 0; fxFilter = ''; moveMul = 1; const X = n43X(), Y = n43Y(); for (let r = .3; r < 1.4; r += .1) for (let q = 0; q < 12; q++) { const x = ydB(p.x + Math.cos(q * .5236) * (p.r + r)), y = ydB(p.y + Math.sin(q * .5236) * (p.r + r)); if (!n43Block(x + YD.M, y + YD.M) && !level43n.puds.some(e => Math.hypot(ydW(e.x - x), ydW(e.y - y)) < e.r)) { cam.x = x + YD.M; cam.y = y + YD.M; L.px = cam.x; L.py = cam.y; r = 9; break; } } noiseHit(.5, 'bandpass', 800, 1, .4, .01); return n43Note('はい出した。……水たまりは、もう、静かに空を映している。', 4.5); }
  if (L.sink >= 1) n43End('黒い水面が、ゆっくりと閉じていく。<br>……カメラは、深さ数センチの水たまりから見つかった。');
}
// ---- 雷 ----
function n43Storm(dt) { const L = l43n, w = level43n; w.flash = Math.max(0, (w.flash || 0) - dt * 3.2); L.roar = Math.max(0, L.roar - dt); if (settings.calm) w.flash = Math.min(w.flash, .25); if ((L.storm -= dt) > 0) return; L.storm = 38 + Math.random() * 50; const near = Math.random() < .4; if (near) { w.flash = 1; n43Later(L, 130, () => { w.flash = .7; }); } n43Later(L, near ? 900 : 60, () => { L.roar = 11; const v = near ? .55 : .26; noiseHit(4.5, 'lowpass', 110, .8, v, .12); noiseHit(6, 'lowpass', 70, 1.2, v * .8, .9); if (near) noiseHit(.9, 'lowpass', 420, .7, .3, .01); cap(near ? '近い雷' : '遠くの雷'); if (level43n.uses.some(u => u.id === 'crack')) n43Say('storm', '雷が鳴っているあいだ、壁のひびの奥が、青白く光っている。', 5); }); }
// ================= 手の届くもの =================
const N43_MAT = ['段ボール箱', '竹の箱', '鉄の箱'];
function n43Label(u) {
  const L = l43n; switch (u.id) {
    case 'gap': return l20Has(N43_OUT.gap, N43_OUT.gap2) ? '[E] すき間を抜けて、大きな通りへ出る' : ''; case 'big': return l20Has(N43_OUT.big) ? '[E] 段ボールの中へもぐる' : ''; case 'bench': return '[E] ベンチに座る';
    case 'dine': return '[E] 食堂ののれんをくぐる';
    case 'bed': return '[E] 段ボールの寝床で眠る'; case 'crack': return L.roar > 0 ? '[E] 光るひびへ、体を押しこむ' : ''; case 'hosp': return '[E] 病院の裏口を、体当たりでこわす'; case 'rung': return '[E] はしごを上る'; case 'ash': return '[E] 缶の灰を、室外機に入れる';
    case 'box': return u.o.op ? '' : `[E] ${N43_MAT[u.o.mat]}を開ける`; case 'mag': return '[E] 雑誌を見る'; case 'vend': return L.got[u.o.base] ? '' : '[E] 自動販売機のボタンを押す'; case 'plane': return '[E] 紙飛行機をひらく'; case 'cat': return level43n.cat && level43n.cat.st !== 'go' ? '[E] 猫をなでる' : '';
  } return '';
}
function n43Pick() { const L = l43n, w = level43n; if (scene !== 'level43n' || !L || L.busy || L.held || state !== 'game') return null; const X = n43X(), Y = n43Y(), c = Math.cos(cam.a), s = Math.sin(cam.a); let best = null, bd = 9; for (const u of w.cat ? [...w.uses, w.cat.use] : w.uses) { const dx = ydW(u.x - X), dy = ydW(u.y - Y), d = Math.hypot(dx, dy); if (d > u.r + .42 || d > bd || d > .25 && dx * c + dy * s < d * .66 || !n43Label(u)) continue; bd = d; best = u; } return best; }
FLOOR_USE.push({ label: () => { const u = n43Pick(); return u ? n43Label(u) : ''; }, use: () => { if (scene !== 'level43n') return; const u = n43Pick(); if (u) n43Use(u); } });
function n43Use(u) {
  const L = l43n, w = level43n, o = u.o; switch (u.id) {
    case 'gap': return n43Out(l20Has(N43_OUT.gap2) && (u.k % 2 || !l20Has(N43_OUT.gap)) ? 'gap2' : 'gap', '体を横にして、すき間へ入る。……光が、強くなる。人の声が、すぐそこにある。', 2, '#fff2dc');
    case 'big': rustle(); return n43Out('big', '頭から、もぐりこむ。……底に、手がつかない。段ボールが、どこまでも続いている。', 1.9);
    case 'dine': noiseHit(.6, 'bandpass', 700, 5, .14, .06); return n43Out('dine', '戸を引くと、明かりと、湯気と、大勢の声があふれてきた。', 1.8, '#fff');
    case 'bench': return n43Bench(); case 'bed': return n43Out('bed', '横になると、段ボールは、思ったより温かかった。……まぶたが、重い。', 2.6); case 'crack': return n43Out('crack', '雷鳴と同時に、壁が、体をすり抜けた。……落ちていく。', 1.6); case 'hosp': noiseHit(.5, 'lowpass', 300, 1, .7, .004); return n43Out('hosp', '三度目で、鍵がこわれた。……消毒液の匂いがする。', 1.8); case 'rung': return n43Out('rung', '屋上の空に、ゆがんだ所がある。……手を伸ばすと、体が、浮いた。', 2, '#0a0c18'); case 'ash': return n43Out('ash', '灰を吸いこんだ室外機が、低くうなり始めた。……足もとが、下へ、動いている。', 2);
    case 'box': return n43BoxOpen(u, L, w); case 'mag': return n43Mag(u, L);
    case 'vend': L.got[o.base] = 1; blip(1250, .06, 'square', .05); return n43Later(L, 700, () => { noiseHit(.3, 'lowpass', 380, 2, .6, .004); noiseHit(.16, 'bandpass', 1500, 4, .25, .004); l110s.bagW++; l110Save(); n43Note(`お金は入れていないのに、缶が落ちてきた。……アーモンドウォーターと書いてある。${l36Bag()}`, 4.5); });
    case 'plane': rustle(); w.uses.splice(w.uses.indexOf(u), 1); { const i = w.fly.indexOf(u.p); if (i >= 0) w.fly.splice(i, 1); } if (u.letter === undefined) return toast('何も書いていない、白い紙だ。……折り目だけが、とても丁寧だ。', 4); return openReader([N43_LETTER[u.letter]], 0);
    case 'cat': return n43Pet(L, w);
  }
}
function n43BoxOpen(u, L, w) {
  const o = u.o, open = () => { o.op = 1; o.q = [null, null]; const s = { none: '空だ。', junk: ['曲がった釘と、ねじと、片方だけの靴。……使えそうな物は無い。', '割れた瓦と、さびた針金だ。だれかが、何かを作っていたらしい。', '古い新聞紙が、丸めて詰めてある。……どの字も、読めない。'][u.k] }[u.it]; if (s) return n43Note(s, 4); if (u.it === 'bat') { addBattery(.5); return n43Note('電池が入っていた。ライトに使えそうだ。', 4); } if (u.it === 'water') l110s.bagW += 1; else l110s.bagF += 1; l110Save(); n43Note((u.it === 'water' ? 'アーモンドウォーターだ。封は、切れていない。' : '缶詰と、乾いたパンだ。まだ、食べられる。') + l36Bag(), 4.5); };
  if (!o.mat) { rustle(); noiseHit(.18, 'bandpass', 800, 1.5, .2, .01); return open(); } L.busy = true; moveMul = 0; setPrompt(''); toast(o.mat === 2 ? 'ふたが、さびついている。……力を込める。' : '竹を編んだふたを、少しずつ、ほどいていく。', 2); for (let k = 0; k < 3; k++) n43Later(L, k * 480, () => o.mat === 2 ? noiseHit(.35, 'bandpass', 1100 + k * 200, 9, .3, .05) : noiseHit(.25, 'bandpass', 2100, 3, .15, .03)); n43Later(L, 1600, () => { L.busy = false; moveMul = 1; L.noise = 2; open(); });
}
const N43_MAG = ['日本語のように見えるのに、一文字も読めない。', '路地の写真が、何枚も並んでいる。……どれも、撮った人の影だけが、写っていない。', '写真の人の顔は、全部、指でこすったように、つぶれている。', '粘りのある、黒いものが付いている。ページが、もう開かない。', '載っている地図は、たった今歩いてきた道と、同じ形だ。', '最後のページは、赤い塗料で、塗りつぶされている。'];
function n43Mag(u, L) { rustle(); noiseHit(.2, 'highpass', 2800, 1, .05, .03); L.mag = (L.mag ?? u.k * 2 - 1) + 1; toast(N43_MAG[L.mag % N43_MAG.length], 4.5); }
const N43_LETTER = ['<h3>（折り目のついた便せん）</h3><p>元気にしていますか。<br>ごはんは、ちゃんと食べていますか。</p><p>あなたの部屋は、そのままにしてあります。<br>窓も、すこしだけ、開けてあります。</p><p>……字の形に、見覚えがある。</p>', '<h3>（ノートの切れはし）</h3><p>そっちは、何時ですか。<br>こっちは、ずっと夕方です。</p><p>探しに行った人が、まだ、帰ってきません。<br>もし会ったら、もういいよ、と伝えてください。</p>', '<h3>（チラシの裏）</h3><p>これを読んだら、同じように折って、空へ投げてください。<br>届いたことが、わかるので。</p><p>大きな通りの音がするほうへ。<br>壁のすき間の、明るいほうへ。</p>'];
async function n43Bench() {
  const L = l43n, w = level43n; if (state === 'talk') return; talkOpen(); L.busy = true; const can = l20Has(N43_OUT.bench), list = can ? ['ここで眠る', '少し休む', 'やめる'] : ['少し休む', 'やめる'], k = await ask(list, '', 'だれもいない公園の、古いベンチだ。……座ると、急に、眠気がしてきた。'); if (!n43On(L)) return; if (TALK.on) talkClose(); L.busy = false; const v = list[k];
  if (v === 'ここで眠る') return n43Out('bench', 'ぶらんこの鳴る音が、遠くなっていく。……次に目を開けたら、地面が、濡れていた。', 2.6); if (v !== '少し休む') return; L.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, 1.2); n43Later(L, 2200, () => { L.hp = 3; L.rest = 0; L.mind = 0; L.busy = false; state = 'game'; fadeTo(0, 1.4); n43Note('少し休んだ。……空の色は、さっきと、何も変わっていない。', 4.5); });
}
function n43Out(o, text, sec = 1.8, col = '#000') { const L = l43n, name = N43_OUT[o]; if (L.busy || !l20Has(name)) return; L.busy = true; state = 'transition'; setPrompt(''); doGlitch(.3); toast(text, 4.5); fadeTo(1, sec, col); n43Later(L, sec * 1000 + 800, () => { n43Clean(); l20Go(name, 'l43n'); }); }
// ================= 落書き・紙飛行機 =================
// チョークの絵：目を離したすきに、行く先の近くへ動く
function n43Chalk(dt) {
  const L = l43n, w = level43n; for (const o of w.chalks) if (n43D(o) < 1.7) { if (!o.seen) { o.seen = 1; L.chk = (L.chk || 0) + 1; n43Say('chalk', '地面に、チョークで絵が描いてある。……子供が、遊んでいたのだろうか。', 4.5); } else if (o.moved) { o.moved = 0; n43Say('chalk2', 'このチョークの絵は、さっき、別の路地で見た。……ついてきている。', 5); } }
  if ((L.chalkT -= dt) > 0) return; L.chalkT = 9; const o = w.chalks.find(q => q.move && q.seen && !q.moved && n43D(q) > 5); if (!o) return; for (let t = 0; t < 60; t++) { const k = w.cells[Math.random() * w.cells.length | 0], p = { x: k % 64 + .5, y: (k >> 6) + .5 }, d = n43D(p); if (d < 4 || d > 9 || w.hot.has(k) || w.vis && w.vis[k] === 1) continue; o.x = p.x; o.y = p.y; o.q = [null, null]; o.cs = null; o.moved = 1; break; }
}
// 紙飛行機（夕方）と、落ちてくる瓦
function n43Fly(dt, play) {
  const L = l43n, w = level43n, X = n43X(), Y = n43Y();
  if (play && L.zone === 1 && !w.fly.some(o => !o.tile && !o.down) && (L.planeT -= dt) < 0) { L.planeT = 35 + Math.random() * 40; const a = cam.a + (Math.random() - .5) * .3; let r = 1; while (r < 7 && w.hAt(X + Math.cos(a) * (r + .3), Y + Math.sin(a) * (r + .3)) < .2) r += .2; if (r > 2.4) w.fly.push({ x: ydB(X + Math.cos(a) * r), y: ydB(Y + Math.sin(a) * r), z: 1.75, a: a + 3.14, pi: 0, t: 0, d: r }); else L.planeT = 4; }
  for (const o of w.fly) { o.t += dt; if (o.tile) { o.vz -= dt * 5.5; o.z += o.vz * dt; o.x = ydB(o.x + o.vx * dt); o.y = ydB(o.y + o.vy * dt); o.r += dt * 9; if (o.z < .02) { o.dead = 1; noiseHit(.3, 'highpass', 1700, .9, .5, .003); noiseHit(.2, 'lowpass', 500, 1, .5, .003); if (play && n43D(o) < .5) n43Hurt('屋根の上から、廃材の腕が、振り下ろされる。……見上げたところで、映像は終わっている。', '瓦が、肩をかすめた。……屋根の上に、何かいる。', {}); } continue; }
    if (o.down) { o.z = Math.max(.015, o.z - dt * .8); if (o.z > .02) { o.x = ydB(o.x + Math.cos(o.a) * dt * .3); o.y = ydB(o.y + Math.sin(o.a) * dt * .3); } continue; }
    const d = n43D(o), ta = Math.atan2(ydW(Y - o.y), ydW(X - o.x)); if (o.t < 9) n43Turn(o, ta, 1 - Math.exp(-dt * 5)); o.x = ydB(o.x + Math.cos(o.a) * dt * 1.25); o.y = ydB(o.y + Math.sin(o.a) * dt * 1.25); o.z += ((.6 + Math.min(1.1, d * .2)) + Math.sin(o.t * 3) * .04 - o.z) * (1 - Math.exp(-dt * 3)); o.pi = -.25; if (o.t > .6) n43Say('plane', '夕焼けの空から、紙飛行機が、降りてくる。', 3.5);
    if (d < .2 || o.t > 16 || w.hAt(o.x, o.y) > o.z) { const hit = d < .2; o.down = 1; o.pi = 0; if (w.hAt(o.x, o.y) > .1) { o.dead = 1; continue; } if (hit) { noiseHit(.08, 'bandpass', 2300, 2, .3, .003); cam.pitch -= PH * .04; toast('こつん。……頭に、紙飛行機が当たった。', 3); o.x = ydB(X + Math.cos(cam.a) * .35); o.y = ydB(Y + Math.sin(cam.a) * .35); if (w.hAt(o.x, o.y) > .1) { o.x = ydB(X); o.y = ydB(Y); } } L.pl = (L.pl || 0) + 1; w.uses.push({ x: o.x, y: o.y, r: .5, id: 'plane', p: o, letter: L.pl % 2 ? undefined : (L.pl / 2 - 1) % N43_LETTER.length }); }
  } if (w.fly.some(o => o.dead)) w.fly = w.fly.filter(o => !o.dead);
}
// ================= いるもの =================
// 路地のマスを 1 つずつたどって歩く。b.c 今のマス・b.to 次のマス・b.side 中央からのずれ（進むマスの向きで決める。体の向きで決めると、目標も一緒に回って着けない）
function n43Walk(w, b, dt, sp, pick) {
  if (b.to === undefined) { b.c = n43Cell(b.x, b.y); b.to = b.c; } const mid = k => { const i = ydW((b.to & 63) - (b.c & 63)), j = ydW((b.to >> 6) - (b.c >> 6)), s = b.side || 0; return [(k & 63) + .5 - j * s, (k >> 6) + .5 + i * s]; }, [tx, ty] = mid(b.to), dx = ydW(tx - b.x), dy = ydW(ty - b.y), d = Math.hypot(dx, dy);
  if (d < .12) { const x = b.to & 63, y = b.to >> 6, o = [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([i, j]) => ((y + j & 63) << 6) | (x + i & 63)).filter(k => w.op[k] && !w.hot.has(k)), f = o.filter(k => k !== b.c), n = pick ? pick(o, b) : (f.length ? f : o)[Math.random() * (f.length || o.length) | 0]; b.c = b.to; if (n !== undefined) b.to = n; return; }
  const a = Math.atan2(dy, dx), m = Math.min(d, sp * dt); n43Turn(b, a, 1 - Math.exp(-dt * 7)); b.x = ydB(b.x + dx / d * m); b.y = ydB(b.y + dy / d * m); b.g += m * 21; b.v += (Math.min(1, .55 + sp * .3) - b.v) * (1 - Math.exp(-dt * 6));
}
// 道のり（マスの数）。to へ近づくマスを選ぶ
function n43Field(w, x, y, R = 26) { const f = new Int16Array(4096).fill(-1), q = [n43Cell(x, y)]; f[q[0]] = 0; for (let h = 0; h < q.length; h++) { const k = q[h]; if (f[k] >= R) break; for (const [i, j] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { const n = (((k >> 6) + j & 63) << 6) | ((k & 63) + i & 63); if (w.op[n] && f[n] < 0) { f[n] = f[k] + 1; q.push(n); } } } return f; }
const n43Toward = f => o => o.filter(k => f[k] >= 0).sort((a, b) => f[a] - f[b])[0];
// 壁にさえぎられずに見えるか
function n43See(w, b, r) { const X = n43X(), Y = n43Y(), dx = ydW(X - b.x), dy = ydW(Y - b.y), d = Math.hypot(dx, dy); if (d > r) return false; for (let t = .3; t < d; t += .2) if (w.hAt(b.x + dx * t / d, b.y + dy * t / d) > .7) return false; return true; }
function n43Folk(L, w) {
  const R = Math.random, spot = (lo, hi, f = () => true) => { for (let t = 0; t < 400; t++) { const k = w.cells[R() * w.cells.length | 0], p = { x: (k & 63) + .5, y: (k >> 6) + .5 }, d = n43D(p); if (d > lo && d < hi && !w.hot.has(k) && f(k, p)) return p; } return null; }, add = (kind, p, o) => { const b = { kind, ...p, a: R() * 6.28, g: 0, v: 0, k: 1, ...o }; w.folk.push(b); return b; };
  L.men = [0, 1, 2].map(i => spot(i ? 9 : 5, i ? 30 : 14)).filter(Boolean).map((p, i) => add('man', p, { side: -.2, umb: i === 1, mut: R() * 3 }));
  const wp = spot(13, 34, k => w.zone[k] > 0 && w.op[k] === 1) || spot(13, 40); if (wp) L.wm = add('woman', wp, { st: 'wait', t: 0, home: { ...wp } });
  L.sc = []; for (const p of w.perch.map(p => [wp ? Math.hypot(ydW(p.x - wp.x), ydW(p.y - wp.y)) : 0, p]).sort((a, b) => a[0] - b[0]).filter((e, i, l) => i === 0 || i === l.length - 1).map(e => e[1])) L.sc.push(add('crow', { x: ydB(p.x), y: ydB(p.y) }, { z: p.z, n: p.n, a: Math.atan2(p.n[1], p.n[0]), up: true, cool: 3, arm: 0, st: 'idle' }));
  const gp = spot(15, 40, k => !wp || Math.hypot(ydW((k & 63) - wp.x), ydW((k >> 6) - wp.y)) > 10); L.gang = []; if (gp) { const f = n43Field(w, gp.x, gp.y, 7); L.home = f; for (const [kind, o] of [['boss', {}], ['guard', { hook: true }], ['guard', {}]]) L.gang.push(add(kind, { ...gp }, { st: 'roam', t: 0, rest: 2 + R() * 6, side: kind === 'boss' ? 0 : o.hook ? .18 : -.18, ...o })); }
  for (let i = 0; i < 5; i++) w.birds.push({ x: 0, y: 0, z: 4.2, a: 0, g: i * 2, ph: i * 1.257, st: 'fly' }); if (R() < .3) n43CatPut(w);
}
function n43Men(dt, play) { const L = l43n, w = level43n; for (const b of L.men) { n43Walk(w, b, dt, .62); const d = n43D(b); b.side = d < 1.3 ? -.27 : -.2; if (d < 5 && (b.mut -= dt) < 0) { b.mut = .16 + Math.random() * (Math.random() < .2 ? 1.6 : .2); const v = .05 * (1 - d / 5.5); blip(84 + Math.random() * 34, .09, 'sawtooth', v); noiseHit(.08, 'bandpass', 500 + Math.random() * 900, 5, v * 1.6, .01); if (d < 3.4) cap('低いつぶやき', n43Ang(b)); } if (d < 3.2 && play && n43See(w, b, 4)) n43Say('man', '会社員のような人が、歩いてくる。……全身が、影のように黒い。\nこちらには、気づいてもいないようだ。', 5.5); } }
// 笑顔の女性：知っている声で呼ぶ。近づくと、追ってくる
function n43Woman(dt, play) {
  const L = l43n, w = level43n, b = L.wm; if (!b) return; b.t += dt; const d = n43D(b), see = d < 9 && n43See(w, b, 9); if (b.st === 'gone') { b.k = 0; if (b.t > 40) { for (let t = 0; t < 80; t++) { const k = w.cells[Math.random() * w.cells.length | 0], p = { x: (k & 63) + .5, y: (k >> 6) + .5 }, e = n43D(p); if (e > 14 && e < 26 && w.zone[k] > 0 && !w.hot.has(k)) { Object.assign(b, p, { st: 'wait', t: 0, k: 1, to: undefined }); break; } } } return; }
  if (!play) return; const face = n43Ang(b) + 3.14;
  if (b.st === 'wait') { b.v *= .9; n43Turn(b, face, 1 - Math.exp(-dt * 3)); if (d < 13 && (L.voice -= dt) < 0) { L.voice = 11 + Math.random() * 7; const o = n43Ang(b); for (const [t, f] of [[0, 330], [230, 392], [520, 294]]) n43Later(L, t, () => { blip(f, .26, 'triangle', .05); blip(f * 2.01, .2, 'sine', .015); }); cap('知っている人の声', o); if (L.quiet < L.t) n43Note(['「……ねえ、こっち。こっちだよ」\n聞き覚えのある声だ。', '「よかった、無事だったんだ。……早く、おいで」', '「どうして、来てくれないの」'][(L.vn = (L.vn ?? -1) + 1) % 3], 4); } if (see && d < 6) n43Say('wm', '路地の奥に、だれか立っている。……黒い体に、笑顔だけが、浮かんでいる。\n近づいては、いけない。', 5.5); if (d < 2.7 && see) { b.st = 'rush'; b.t = 0; b.way = 0; noiseHit(1, 'bandpass', 2400, 6, .3, .02); blip(980, .7, 'sawtooth', .06); padRumble(.5, .7, .4); n43Note('笑い声が、近づいてくる。走れ！', 2.2); } }
  else if (b.st === 'rush') { if ((b.way -= dt) < 0) { b.way = .3; b.f = n43Field(w, n43X(), n43Y()); if (b.f[b.to] > b.f[b.c]) [b.c, b.to] = [b.to, b.c]; } if (d < 1.1 && see) { n43Turn(b, face, .3); const a = face, x = ydB(b.x + Math.cos(a) * dt * 1.7), y = ydB(b.y + Math.sin(a) * dt * 1.7); if (d > .4 && w.hAt(x, y) < .1) { b.x = x; b.y = y; b.to = undefined; } b.g += dt * 14; } else n43Walk(w, b, dt, 1.72, n43Toward(b.f)); if ((b.lau = (b.lau || 0) - dt) < 0) { b.lau = .5; blip(700 + Math.random() * 300, .1, 'triangle', .05 / (1 + d * .3)); cap('笑い声', n43Ang(b)); } if (d < .55) { if (n43Hurt('黒い体に浮かんだ笑顔が、画面いっぱいに、近づいてくる。<br>……知っている人の声で、名前を呼ばれた。', '冷たい指が、首に触れた。……振りほどいて、走る。', { t: 3 })) { b.st = 'gone'; b.t = 0; } else if (cheat.god) { b.st = 'gone'; b.t = 0; } } if (b.t > 11 || d > 11) { b.st = 'gone'; b.t = 0; n43Say('wm2', '笑い声が、止んだ。……振り返っても、だれもいない。', 4); } }
}
// 案山子：目は見えない。真下の近くで音を立てると、瓦を落とす
function n43Scare(dt, play) { const L = l43n, w = level43n; for (const b of L.sc) { const d = n43D(b), r = [0, 1.5, 3.4], R = L.noise < 1 ? L.noise * r[1] : r[1] + (L.noise - 1) * (r[2] - r[1]); b.cool -= dt; if (d < 5 && play) n43Say('sc', '屋根のふちに、廃材を組んだ案山子が立っている。……足音のするほうへ、首が動いた。\n音を立てずに、通り抜けたほうがいい。', 6); if (b.st === 'idle') { b.arm = Math.max(0, b.arm - dt * 1.6); if (play && b.cool < 0 && d < R && !cheat.god) { b.st = 'lift'; b.t = 0; b.ax = n43X(); b.ay = n43Y(); noiseHit(.8, 'bandpass', 640, 9, .4, .1); cap('頭の上で、きしむ音', n43Ang(b)); if (!L.msg.lift) { L.msg.lift = 1; n43Note('頭の上で、木がきしんだ。', 1.8); } } } else { b.t += dt; b.arm = Math.min(1, b.t / .75); n43Turn(b, Math.atan2(ydW(b.ay - b.y), ydW(b.ax - b.x)), 1 - Math.exp(-dt * 6)); if (b.t > .95) { b.st = 'idle'; b.cool = 4.5; const z = b.z + .55, T = (0 + Math.sqrt(2 * 5.5 * z)) / 5.5; w.fly.push({ tile: 1, x: b.x, y: b.y, z, vz: 0, vx: ydW(b.ax - b.x) / T, vy: ydW(b.ay - b.y) / T, r: 0, t: 0 }); noiseHit(.2, 'bandpass', 400, 2, .3, .01); } } } }
// 画材を持つ者と、武器を持つ者：7 マスの縄張りを回る。見つかると追われるが、縄張りの外までは来ない
function n43Gang(dt, play) {
  const L = l43n, w = level43n; if (!L.gang.length) return; const [boss, ...gs] = L.gang, home = L.home, inH = o => o.filter(k => home[k] >= 0), roam = (o, b) => { const f = inH(o).filter(k => k !== b.c), q = f.length ? f : inH(o); return q[Math.random() * q.length | 0]; };
  boss.rest -= dt; if (boss.paint) { boss.v *= .9; if (n43D(boss) < 7 && (boss.sp = (boss.sp || 0) - dt) < 0) { boss.sp = .9; noiseHit(.6, 'highpass', 4200, .8, .1 * (1 - n43D(boss) / 7.5), .05); cap('塗料を吹き付ける音', n43Ang(boss)); } if (boss.rest < 0) { boss.paint = false; boss.rest = 7 + Math.random() * 7; } } else { n43Walk(w, boss, dt, .5, roam); if (boss.rest < 0) { boss.paint = true; boss.rest = 6; const x = Math.floor(boss.x), y = Math.floor(boss.y), i = [[1, 0], [0, 1], [-1, 0], [0, -1]].find(([a, b]) => !w.isOpen(x + a, y + b)); if (i) boss.a = Math.atan2(i[1], i[0]); } }
  for (const b of gs) {
    b.t += dt; const d = n43D(b), see = play && d < 5.5 && n43See(w, b, 5.5), a = n43Ang(b) + 3.14, look = see && (Math.cos(a - b.a) > .25 || d < 1.4 && L.noise > .4), here = home[n43Cell(n43X(), n43Y())] >= 0; if (d < 7 && see) n43Say('gang', '深く帽子をかぶった者たちが、壁に、赤い絵を描いている。\n鉄パイプを持った者が、まわりを見張っている。……見つかる前に、離れよう。', 6);
    if (b.st === 'roam') { b.arm = Math.max(0, (b.arm || 0) - dt * 2); const bd = Math.hypot(ydW(boss.x - b.x), ydW(boss.y - b.y)); if (bd > 3) { if ((b.way = (b.way || 0) - dt) < 0) { b.way = .8; b.f = n43Field(w, boss.x, boss.y, 16); } n43Walk(w, b, dt, .8, n43Toward(b.f)); } else n43Walk(w, b, dt, .42, roam); if (look && here && !cheat.god) { b.al = (b.al || 0) + dt * (d < 2.5 ? 2.5 : 1); if (b.al > .7) { b.st = 'chase'; b.t = 0; b.way = 0; b.lost = 0; for (const [t, f] of [[0, 520], [150, 390]]) n43Later(L, t, () => blip(f, .14, 'square', .06)); cap('鋭い口笛', n43Ang(b)); n43Note('見つかった。……鉄パイプを引きずる音が、近づいてくる。', 2.6); } } else b.al = 0; }
    else { if ((b.way -= dt) < 0) { b.way = .35; b.f = n43Field(w, n43X(), n43Y()); if (b.f[b.to] > b.f[b.c]) [b.c, b.to] = [b.to, b.c]; } b.lost = see ? 0 : b.lost + dt; if (!play) continue; if (d < .95 && see) { b.v *= .85; n43Turn(b, a, .2); b.arm = Math.min(1, (b.arm || 0) + dt * 2.4); if (b.arm >= 1) { b.arm = 0; noiseHit(.2, 'bandpass', 900, 1, .3, .01); if (d < .85) n43Hurt('鉄パイプを持った者たちが、輪になって、見下ろしている。<br>……壁に、赤い塗料で、人の形が描かれていく。', '腕を、鉄パイプで打たれた。……走れ！', { t: 1.6 }); } } else { b.arm = Math.max(0, (b.arm || 0) - dt); n43Walk(w, b, dt, 1.75, n43Toward(b.f)); } if (d < 8 && (b.dg = (b.dg || 0) - dt) < 0) { b.dg = .45; noiseHit(.3, 'bandpass', 1900, 8, .1 / (1 + d * .4), .03); } if (b.lost > 4 || !here && b.t > 2 || b.t > 16) { b.st = 'roam'; b.al = 0; b.t = 0; n43Say('gang2', '足音が、離れていく。……縄張りの外までは、追ってこないらしい。', 4.5); } }
  }
}
// 巨大な鳥：上を回っている。広場に長くいると、1 羽ずつ降りてくる
function n43Birds(dt, play) {
  if (!level43n.birds.length) return; const L = l43n, w = level43n, X = n43X(), Y = n43Y(); let sq = null, sd = 99; for (const s of w.squares) { const p = { x: s.x + .5, y: s.y + .5 }, d = n43D(p); if (d < sd) { sd = d; sq = p; } } const out = sd < 2.1 && L.zone !== 2;
  L.open = Math.max(0, out && play ? L.open + dt : L.open - dt * 2); if (out && L.open > .8) n43Say('sq', '開けた場所に出た。……見上げると、大きな黒い鳥が、輪を描いている。\n長くは、いないほうがいい。', 5.5); const cxy = sd < 14 ? sq : { x: X, y: Y };
  w.birds.forEach((b, i) => { b.g += dt * (b.st === 'dive' ? 16 : 5.5); if (b.st === 'fly') { const a = w.t * .38 + b.ph, r = 2.6 + i * .5, tx = cxy.x + Math.cos(a) * r, ty = cxy.y + Math.sin(a) * r, k = 1 - Math.exp(-dt * .9); if (!b.on || Math.hypot(ydW(tx - b.x), ydW(ty - b.y)) > 18) { b.on = 1; b.x = ydB(tx); b.y = ydB(ty); } b.x = ydB(b.x + ydW(tx - b.x) * k); b.y = ydB(b.y + ydW(ty - b.y) * k); b.z += (5.2 + Math.sin(a * 2 + i) * .4 - b.z) * (1 - Math.exp(-dt)); b.a = a + 1.57; b.pi = 0; return; }
    b.t += dt; if (b.st === 'dive') { const d = n43D(b), a = n43Ang(b) + 3.14; n43Turn(b, a, 1 - Math.exp(-dt * 6)); const s = 2.7 * dt; b.x = ydB(b.x + Math.cos(b.a) * s); b.y = ydB(b.y + Math.sin(b.a) * s); b.z += (.62 - b.z) * (1 - Math.exp(-dt * Math.max(.8, 3.4 - d))); b.pi = -.5; if (d < .5 && b.z < 1.2) { if (play && out) n43Hurt('黒い羽が、画面をおおう。……鳴き声が、いくつも、重なっている。', 'くちばしが、頭をかすめた。……狭い路地へ、逃げこめ！', { t: 1.4 }); b.st = 'up'; b.t = 0; } if (b.t > 4 || !out) { b.st = 'up'; b.t = 0; } } else { b.x = ydB(b.x + Math.cos(b.a) * dt * 2); b.y = ydB(b.y + Math.sin(b.a) * dt * 2); b.z += dt * 1.9; b.pi = .4; if (b.z > 4.6) b.st = 'fly'; } });
  if (out && L.open > 6 && (L.birdT -= dt) < 0 && !cheat.god) { L.birdT = 3.6; const b = w.birds.find(q => q.st === 'fly'); if (b) { b.st = 'dive'; b.t = 0; n43Caw(.3, b); n43Say('dive', '一羽が、羽をたたんだ。……降りてくる！', 2); } } if ((L.caw = (L.caw ?? 9) - dt) < 0) { L.caw = 9 + Math.random() * 14; n43Caw(sd < 9 ? .16 : .06, w.birds[0]); }
}
function n43Caw(v, b) { const L = l43n; for (let k = 0, n = 2 + (Math.random() * 2 | 0); k < n; k++) n43Later(L, k * 330, () => { blip(430 - k * 24, .22, 'sawtooth', v * .3); noiseHit(.24, 'bandpass', 1250, 4, v, .015); }); cap('大きな鳥の鳴き声', n43Ang(b)); }
// 猫：まれにいる。寄ってきて、しばらくすると去っていく
function n43CatPut(w, near) { const l = w.cells.filter(k => { const d = n43D({ x: (k & 63) + .5, y: (k >> 6) + .5 }); return !w.hot.has(k) && (near ? d > .8 && d < 2.6 : d > 7 && d < 22); }), k = l[Math.random() * l.length | 0]; if (k === undefined) return; w.cat = { x: (k & 63) + .5, y: (k >> 6) + .5, a: 0, g: 0, v: 0, z: .1, c: Math.random() * 3 | 0, st: 'sit', sit: true, t: 0, n: 0, use: { x: 0, y: 0, r: .35, id: 'cat' } }; }
function n43Cat(dt) {
  const w = level43n, b = w.cat; if (!b) return; b.t += dt; const d = n43D(b), a = n43Ang(b) + 3.14; if (b.st === 'sit') { n43Turn(b, a, 1 - Math.exp(-dt * 2)); if (d < 3.4 && n43See(w, b, 4)) { b.st = 'come'; b.t = 0; b.sit = false; n43Meow(); n43Say('cat', '猫だ。……黒くもないし、笑ってもいない。ふつうの、猫だ。', 5); } }
  else if (b.st === 'come') { b.sit = d < .5 && b.v < .15; n43Turn(b, d < .5 ? a + Math.sin(b.t * .7) * .9 : a, 1 - Math.exp(-dt * 5)); const sp = d > .42 ? Math.min(1.1, d * .9) : 0, x = ydB(b.x + Math.cos(a) * sp * dt), y = ydB(b.y + Math.sin(a) * sp * dt); if (w.hAt(x, y) < .1) { b.x = x; b.y = y; } b.v += ((sp > .1 ? 1 : 0) - b.v) * (1 - Math.exp(-dt * 6)); b.g += sp * dt * 60; if (d > 7) b.st = 'sit'; }
  else { n43Walk(w, b, dt, .9); if (b.t > 14 || d > 9) w.cat = null; } if (w.cat) { b.use.x = b.x; b.use.y = b.y; b.z = .1; }
}
function n43Meow() { blip(620, .16, 'triangle', .05); n43Later(l43n, 130, () => blip(520, .24, 'triangle', .045)); cap('猫の声'); }
function n43Pet(L, w) { const b = w.cat; b.n++; n43Meow(); noiseHit(.9, 'lowpass', 90, 6, .3, .2); L.mind = 0; if (b.n < 3) return toast(['手を出すと、頭をこすりつけてきた。……あたたかい。', 'のどを、ごろごろ鳴らしている。足もとに、すり寄ってくる。'][b.n - 1], 4); const feed = l110s.bagF > 0; if (feed) { l110s.bagF--; l110Save(); } L.hp = 3; b.st = 'go'; b.t = 0; b.sit = false; b.to = undefined; toast((feed ? '缶詰を、少し分けた。きれいに食べて、' : 'ひとしきりなでると、') + '猫は、しっぽを立てて歩いていった。\n……少しだけ、気が楽になった。', 5.5); }
// ================= 音 =================
function n43Sound(dt) {
  const L = l43n, w = level43n; if ((L.amb -= dt) < 0) { L.amb = 4 + Math.random() * 2; noiseHit(5.5, 'lowpass', 260, .6, .045, 2); noiseHit(5, 'bandpass', 620, .5, .012, 2); if (Math.random() < .3) noiseHit(.5, 'bandpass', 500 + Math.random() * 900, 12, .035, .02); }
  if ((L.hum -= dt) < 0) { L.hum = .42; if (L.ac && L.acD < 5.5) { const v = (1 - L.acD / 5.5) ** 1.6; noiseHit(.9, 'bandpass', 210, 1.6, .3 * v, .22); noiseHit(.9, 'highpass', 1500, .5, .05 * v, .22); blip(100, .8, 'sine', .035 * v); if (L.acD < 3.5) cap('室外機の回る音', n43Ang(L.ac)); } }
}
