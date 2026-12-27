// ---------- Level 8η（地下通路／The Hub η） ----------
// ・白いパネルのトンネル、タイル張りの地下道、下水道、洞窟、地下鉄が入り組んだ、端の無い地下の回廊。ほとんどの η 階層に通じていると言われる
// ・ところどころの壁から、アーモンドウォーターが染み出している。きれいな壁なら飲める。汚れた壁の水は、腹を壊す
// ・ときどき、正体の分からない生き物の声が聞こえる。姿は見えず、襲われることも無い
// ・集落が 2 つある。人は友好的で、道を教え、水と食べ物を分けてくれる
// ・入口：Level 0 の壁に開いた、白いパネルの通路 ／ Level 53η の地下への階段 ／ Level 110η の非常用ボタン ／ Level 20η の普通列車（ほかの η 階層はどれも未作成）
// ・出口：js/world/level8nmap.js の L8N_EXITS（作った階層へは自動でつながる） ／ 下水道の流れ → ほぼ The Void、ごくまれに The Frontrooms
let level8n = null, l8n = null;

function enterLevel8n(how) {
  const seed = levelSeed(), w = buildLevel8n(seed); w.seed = seed; level8n = w; world = w; scene = 'level8n'; animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1;
  const L = l8n = { how, t: 0, msg: {}, walk: 0, busy: false, amb: 2, drip: 1, cryT: 45 + Math.random() * 40, trainT: 30, belly: 0, flick: 0, took: {}, late: false, talk: {}, gave: {}, sips: 0, sewer: 0, sit: null };
  w.blockFn = l8nBlock; w.wrapP = L8N.P; setLevelName('LEVEL 8η'); saveProgress('level8n'); placePlayer(w.spawn); L.px = cam.x; L.py = cam.y; if (humGain) humGain.gain.setTargetAtTime(.006, actx.currentTime, .5);
  state = 'transition'; doGlitch(.25); fadeTo(0, 2.2); setTimeout(() => { if (scene === 'level8n' && l8n === L && state === 'transition' && !L.busy) state = 'game'; }, 1000);
  const m = { l61n: '扉が閉まると、食器の音が消えた。……白い地下通路に、おいしそうな匂いだけが、少し残っている。', l0: '進むうちに、うなりは聞こえなくなっていた。……振り返っても、白い通路が続いているだけ。黄色い壁は、もう見えない。', l3n: '裏口を抜けると、白い地下通路だった。……扉は、もう壁に戻っている。', l53: '階段を下りきると、白い通路に出た。……振り返ると、階段はもう無い。', l64: '扉の先は、低い天井の地下通路だった。……光る柱は、どこにも無い。', l110: '扉が開いた。白いパネルの通路が、まっすぐ奥へ続いている。……エレベーターは、音も無く消えた。', l20n: '電車を降りると、そこはもう駅ではなく、白い地下通路だった。', rewind: '……テープはここから続いている。白い、地下の通路だ。' };
  setTimeout(() => { if (scene === 'level8n' && l8n === L) toast(m[how] || '白いパネルの地下通路。天井の明かりが、床に長く映っている。', 5.5); }, 1700);
}
const l8nSay = (id, s, sec = 5) => { if (l8n.msg[id]) return; l8n.msg[id] = true; toast(s, sec); };
const l8nFl = (x, y) => caveAt(level8n.tube, level8n.tube.hf, x, y), l8nCl = (x, y) => caveAt(level8n.tube, level8n.tube.hc, x, y), l8nSeg = (x = cam.x, y = cam.y) => level8n.tube.segs[level8n.tube.fseg[caveIdx(level8n.tube, x, y)]];
// 立てる所：天井が低すぎる所と、水路の上には入れない
function l8nBlock(x, y) {
  if (l8nCl(x, y) - l8nFl(x, y) < .52) return true; const r = .16; for (const [a, b] of [[r, 0], [-r, 0], [0, r], [0, -r], [.11, .11], [-.11, .11], [.11, -.11], [-.11, -.11]]) { const f = l8nFl(x + a, y + b); if (f < -.12 || l8nCl(x + a, y + b) - f < .3) return true; } return false;
}
function l8nStep() {
  const m = l8nSeg().m; if (m === 4 || m === 5) { noiseHit(.12, 'bandpass', 900 + Math.random() * 600, 1, .16); noiseHit(.12, 'lowpass', 200, 1, .22); } else if (m === 8 || m === 10) { noiseHit(.09, 'bandpass', 420 + Math.random() * 200, 3, .22); if (Math.random() < .3) noiseHit(.2, 'bandpass', 800, 9, .05); } else if (m === 13 || m === 12) { noiseHit(.16, 'highpass', 2600, .8, .08, .01); noiseHit(.12, 'lowpass', 220, 1, .2); }
  else { noiseHit(.06, 'bandpass', 1500 + Math.random() * 300, 1.6, .15); noiseHit(.1, 'lowpass', 190, 1, .22); setTimeout(() => { if (scene === 'level8n') noiseHit(.09, 'bandpass', 1300, 1.6, .035); }, 170); if (m === 3) noiseHit(.12, 'highpass', 3200, 1, .05); }
}

// ================= 毎フレーム =================
function updateLevel8n(dt) {
  const L = l8n, w = level8n; if (!L || !w) return; L.t += dt; if (state !== 'game') return; const { P, M } = L8N;
  // 端の無い通路：区画の外へ出たら、同じ形の反対側へ移す
  for (const k of ['x', 'y']) { const s = cam[k] < M ? P : cam[k] >= M + P ? -P : 0; if (s) { cam[k] += s; L['p' + k] += s; if (L.sit) L.sit[k] += s; } }
  const moved = Math.hypot(cam.x - L.px, cam.y - L.py); L.walk += moved; L.px = cam.x; L.py = cam.y; if (L.sit && Math.hypot(cam.x - L.sit.x, cam.y - L.sit.y) > .05) L.sit = null;
  const f = l8nFl(cam.x, cam.y), h = Math.min(f + w.eye - (L.sit ? .13 : 0), l8nCl(cam.x, cam.y) - .1); cam.h += (h - cam.h) * (1 - Math.exp(-dt * 9)); L.belly = Math.max(0, L.belly - dt); moveMul = L.belly > 0 ? .62 : 1;
  const g = l8nSeg(), m = g.m;
  if (L.walk > 14) l8nSay('tile', '足音が、少し遅れて返ってくる。……どこまで続いているんだろう。'); if (m === 3) l8nSay('sewer', '下水道だ。真ん中を、黒い水が速く流れている。……落ちないように、端を歩こう。', 5.5); if (m === 4) l8nSay('cave', '壁が、途中から岩に変わった。掘った跡は、どこにも無い。'); if (m === 5) l8nSay('sub', '線路だ。レールは錆びていない。……でも、電車が通れる広さでもない。', 5.5);
  if (!L.msg.camp && w.camps.length && g.stub && g.r > 2) l8nSay('camp', '広い部屋に、天幕と灯りが並んでいる。……人がいる。こちらに気づいて、手を上げた。', 5.5); if (L.walk > 70) l8nSay('hub', '扉も横道も、数えきれない。ここを「The Hub η」と呼ぶ人がいるのも、わかる気がする。', 6);
  // さまよっているうちに、さっきまで無かった廊下が開く
  if (!L.late && L.walk > 170) { const s = w.sprites.filter(s => s.late), near = !s.length || s.some(q => Math.hypot(q.x - cam.x, q.y - cam.y) < 13); if (!near) { L.late = true; for (const b of w.boxes) if (b.late) { b.hidden = true; b.solid = false; } toast('……どこかで、壁の動く音がした。通ったはずの場所に、別の廊下が開いているかもしれない。', 6); noiseHit(1.6, 'lowpass', 120, 1, .3, .3); } }
  // ---- 音：換気・水滴・水の流れ・遠くの電車 ----
  if ((L.amb -= dt) < 0) { L.amb = 3.2 + Math.random() * 2; noiseHit(4.2, 'lowpass', m === 3 ? 520 : 260, .6, m === 3 ? .16 : .06, 1.6); if (m === 3) noiseHit(4, 'bandpass', 900, .7, .06, 1.4); } if ((L.drip -= dt) < 0) { L.drip = (m === 3 || m === 4 ? 1 : 4) + Math.random() * 4; l7Drip(true); }
  if ((L.trainT -= dt) < 0) { L.trainT = 50 + Math.random() * 60; noiseHit(6, 'lowpass', 90, 1, m === 5 ? .5 : .2, 2.4); if (m === 5) l8nSay('rumble', '足もとのレールが、細かく震えている。……来ない。いくら待っても、来ない。', 5.5); }
  // ---- 正体の分からない声：姿は見えず、近づいてもこない ----
  if ((L.cryT -= dt) < 0) { L.cryT = 60 + Math.random() * 70; l8nCry(); } if (L.flick > 0) { L.flick -= dt; lightLevel = Math.random() < .3 ? .55 + Math.random() * .3 : 1; } else lightLevel = 1;
  for (const s of w.paths) { const d = Math.hypot(s.x - cam.x, s.y - cam.y); if (s.sweet && d < 6) l8nSay('sweet', '甘い香りがする。……焼き菓子のような。'); if (d < .62 && (!s.late || L.late)) return l8nTake(s); }
  if (scene === 'level8n' && l8n === L && !L.busy) setPrompt(useLabel());
}
function l8nCry() {
  const L = l8n, k = Math.random(); L.flick = .7;
  if (k < .5) { for (let i = 0; i < 9; i++) setTimeout(() => { if (scene === 'level8n') { const q = 1250 - i * 60 + Math.sin(i * 2) * 120; blip(q, .16, 'sawtooth', .009 + Math.sin(i / 8 * 3.1) * .012); noiseHit(.18, 'bandpass', q * 1.6, 9, .05); } }, i * 95); l8nSay('cry', '……金切り声だ。ずっと奥の通路から、反響して聞こえる。人の声では、ない。', 5.5); }
  else { for (let i = 0; i < 5; i++) setTimeout(() => { if (scene === 'level8n') { blip(210 + i * 26, .5, 'triangle', .03); noiseHit(.5, 'bandpass', 380 + i * 40, 7, .07, .1); } }, i * 330); l8nSay('call', '……長い、鳴き声。何かを呼んでいるような。返事は、無い。', 5); }
  L.cries = (L.cries || 0) + 1; if (L.cries === 4) setTimeout(() => { if (scene === 'level8n' && l8n === L && state === 'game') toast('声は、いつも同じくらい遠い。……こちらが動いた分だけ、離れているのかもしれない。', 6); }, 5000);
}

// ================= 出口 =================
function l8nGo(name) { if (/^Level 20 η$/.test(name)) { enterLevel20n('l8n'); return true; } return l20Go(name, 'l8n'); }
// 作られていれば行き、無ければメッセージのあと、元の通路へ戻る
function l8nOut(name, text, s, sec = 1.5, after) {
  const L = l8n; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, sec); if (text) toast(text, 4.5);
  setTimeout(() => {
    if (scene !== 'level8n' || l8n !== L) return; animFn = null; moveMul = 1; fxFilter = ''; if (after) return after(); if (l8nGo(name)) return;
    unlockMouse(); showMsg(`<div>${l20Name(name)}</div><div class="jp">${text}<br>この先（${name}）は……まだ作られていません。</div><div class="k">PRESS ENTER</div>`, () => { if (scene !== 'level8n' || l8n !== L) return; if (s) l8nBack(s); L.busy = false; state = 'game'; fadeTo(0, 1.6); toast(pick(['……気がつくと、地下通路に戻っていた。', '……同じ通路に、立っていた。', '……振り返ると、もとの通路だった。']), 4); });
  }, sec * 1000 + 900);
}
function l8nBack(s) { placePlayer({ x: s.back.x + s.ox, y: s.back.y + s.oy, a: s.back.a }); l8n.px = cam.x; l8n.py = cam.y; }
const l8nPick = E => E.to.find(n => /^Level 20 η$/.test(n) || l20Key(n)) || pick(E.to);
function l8nTake(s) {
  const E = L8N_EXITS[s.ex]; if (l8n.busy) return; if (E.k === 'lift') return l8nLift(s);
  if (E.k === 'door' || E.k === 'thin') { if (E.k === 'thin') { staticBurst(.6, .2); doGlitch(.8); } else noiseHit(.7, 'bandpass', /stone|moss|marble|salt/.test(E.tex) ? 240 : 420, 5, .22, .1); } else if (E.k === 'hole') { noiseHit(.9, 'bandpass', 620, 7, .2, .05); setTimeout(() => thump(0), 700); }
  if (E.k === 'stair') { for (let k = 0; k < 5; k++) setTimeout(() => stairStep(k), k * 300); if (E.maybe && Math.random() < .35) return l8nOut('', '階段を上りきると、……また、同じ地下通路だった。', s, 1.6, () => { const L = l8n, e = pick(level8n.edges.filter(e => e.kind !== 'sewer' && e.kind !== 'cave')), a = e.s.a0 + .9 + 6, M = L8N.M; placePlayer(e.v ? { x: M + e.s.c, y: M + a, a: Math.PI / 2 } : { x: M + a, y: M + e.s.c, a: 0 }); L.px = cam.x; L.py = cam.y; L.busy = false; state = 'game'; fadeTo(0, 1.6); }); }
  l8nOut(l8nPick(E), E.x, s, E.k === 'path' ? 1.8 : 1.4);
}
SPRITE_LABEL.l8nx = s => { const E = L8N_EXITS[s.ex]; return l8n.busy ? '' : '[E] ' + (E.lb || (E.k === 'lift' ? 'エレベーターに乗る' : E.k === 'stair' ? '階段を上る' : '進む')); };
SPRITE_USE.l8nx = s => l8nTake(s);
async function l8nTalkWrap(fn) { const L = l8n; if (L.busy || state === 'talk') return; talkOpen(); L.busy = true; await fn(L); if (l8n !== L || scene !== 'level8n') return; if (TALK.on) { L.busy = false; talkClose(); } L.px = cam.x; L.py = cam.y; }
// エレベーター：-200η 〜 -300η を選べる
function l8nLift(s) {
  blip(880, .3, 'sine', .05); let go = null; const E = L8N_EXITS[s.ex];
  l8nTalkWrap(async () => { await say('', '扉が開いた。操作盤には「-200」から「-300」までの、細かいボタンが並んでいる。'); const l = E.to.filter(n => l20Has(n)).sort(() => Math.random() - .5).slice(0, 4).map(n => +n.match(/-\d+/)[0]).sort((a, b) => b - a), k = await ask([...l.map(String), '降りる'], '', '光っているボタンは、これだけだ。どの階へ行こう。'); if (k < l.length) go = l[k]; }).then(() => { if (go === null || scene !== 'level8n') return; noiseHit(3, 'lowpass', 140, 1, .3, .6); l8nOut(`Level ${go} η`, `エレベーターが、音も無く下りていく。表示が「${go}」で止まった。`, s, 2.2); });
}
// 下水道の流れ。一度目は、確かめるだけ
const l8nCanal = () => { if (scene !== 'level8n' || !l8n || l8n.busy) return null; const g = l8nSeg(); if (g.wl === undefined) return null; const dx = Math.cos(cam.a), dy = Math.sin(cam.a); for (let d = .2; d < .95; d += .1) if (l8nFl(cam.x + dx * d, cam.y + dy * d) < -.3) return [cam.x + dx * (d + .3), cam.y + dy * (d + .3), g]; return null; };
FLOOR_USE.push({ label: () => l8nCanal() ? l8n.sewer ? '[E] 下水の流れに飛び込む' : '[E] 下水をのぞく' : '', use: () => {
  const L = l8n, c = l8nCanal(); if (!c) return; if (!L.sewer) { L.sewer = 1; return toast('流れは速く、底は見えない。……入ったら、二度と戻れない気がする。それでも行くなら、もう一度。', 6); }
  L.busy = true; state = 'transition'; setPrompt(''); noiseHit(1.2, 'lowpass', 700, 1, .6, .02); noiseHit(3.5, 'bandpass', 700, .7, .3, .4); const x0 = cam.x, y0 = cam.y, h0 = cam.h, g = c[2]; let t = 0;
  animFn = dt => { t += dt; const q = Math.min(1, t * 1.6); cam.x = x0 + (c[0] - x0) * q + (g.v ? 0 : t * .9); cam.y = y0 + (c[1] - y0) * q + (g.v ? t * .9 : 0); if (g.v) cam.x += (g.c - cam.x) * q; else cam.y += (g.c - cam.y) * q; cam.h = h0 + (.02 - h0) * q + Math.sin(t * 6) * .03; cam.pitch = Math.sin(t * 4) * 18; };
  toast('水が、体をさらっていく。壁も、明かりも、あっという間に遠ざかる。', 4); fadeTo(1, 2.6);
  setTimeout(() => { if (scene !== 'level8n' || l8n !== L) return; animFn = null; moveMul = 1; if (l20Has('The Frontrooms') && Math.random() < .02) { L.busy = false; return l8nOut('The Frontrooms', '……まぶしい。鳥の声がする。車の音も。', null, .1); } enterVoid('black'); }, 3000);
} });
// l8nOut で戻るとき、下水から来た人は最初の通路へ
const l8nUse = (id, label, use) => { SPRITE_LABEL[id] = label; SPRITE_USE[id] = s => { if (!l8n.busy) use(s, l8n); }; };
l8nUse('l8nbench', () => l8n.sit ? '[E] 通路を眺める' : '[E] ベンチに座る', (s, L) => { if (!L.sit) { L.sit = { x: cam.x, y: cam.y }; rustle(); return toast('赤いベンチに腰を下ろした。明かりの低い唸りだけが聞こえる。', 4); } toast(pick(['誰も来ない。……来ても、たぶん、そのまま通り過ぎていく。', '床に映った明かりが、一瞬だけ揺れた。', '壁の丸い継ぎ目を、奥から数えてみる。……途中で、数が合わなくなった。']), 4.5); });
l8nUse('l8nwet', s => s.clean ? '[E] 染み出した水を飲む' : '[E] 濁った水を飲む', (s, L) => { noiseHit(.3, 'bandpass', 700, 2, .12); if (s.clean) { L.belly = 0; if (L.sips++ < 3) { l110s.bagW++; l110Save(); return toast(`アーモンドの甘い匂い。……空き瓶にも、少し詰めておいた。（水 ${l110s.bagW}・食べ物 ${l110s.bagF}）`, 4.5); } return toast('冷たくて、甘い。', 3); } toast('苦い。……壁の、黒いぬめりの味だ。', 3.5); if (!cheat.god) setTimeout(() => { if (scene === 'level8n' && l8n === L) { L.belly = 25; toast('腹が、きりきりと痛みだした。しばらく、ゆっくりしか歩けない。', 4.5); } }, 5000); });
l8nUse('l8nitem', s => ({ water: '[E] アーモンドウォーターを拾う', food: '[E] 包みを拾う', cell: '[E] 電池を拾う', note: '[E] 紙切れを拾う' })[s.kind], (s, L) => {
  L.took[s.item] = true; rustle(); for (const q of level8n.sprites) if (q.item === s.item) { q.use = null; q.hidden = true; } for (const b of level8n.boxes) if (b.item === s.item) b.hidden = true;
  if (s.kind === 'cell') { addBattery(.5); return toast('電池だ。ライトの残りが増えた。', 3.5); } if (s.kind === 'note') return toast(pick(['「同じ通路は、二度と通れない。通れたと思ったら、それは似ている別の通路だ。」', '「声のするほうへ行った仲間は、三人とも戻らない。声のしないほうへ行った私は、まだ歩いている。」', '「水路には入るな。あの下には、底が無い。」', '「小さなトンネルの先で、本物の電車を見た。昼だった。空が、青かった。」']), 7);
  l110s[s.kind === 'water' ? 'bagW' : 'bagF']++; l110Save(); toast(`${s.kind === 'water' ? 'アーモンドウォーター' : '食べ物の包み'}を鞄に入れた。（水 ${l110s.bagW}・食べ物 ${l110s.bagF}）`, 4);
});
l8nUse('l8nlost', '[E] 貼り紙を読む', () => toast('「行方不明」。……同じような貼り紙が、何枚も重ねて貼ってある。いちばん下のものは、もう字が読めない。', 5.5));
l8nUse('l8nmap', '[E] 地図を見る', () => toast('手描きの地図。通路の線は、どれも紙の端まで延びて、反対の端につながっている。', 5));
l8nUse('l8nseat', '[E] 木箱に触れる', () => toast('座るのに、ちょうどいい高さだ。', 3));
l8nUse('l8ntank', '[E] 水をもらう', (s, L) => { if (L.gave.tank) return toast('みんなの水だ。これ以上は、やめておこう。', 3.5); L.gave.tank = true; l110s.bagW++; l110Save(); noiseHit(.6, 'bandpass', 800, 2, .12, .05); toast(`「ご自由に」と書かれたタンクから、水を一本もらった。（水 ${l110s.bagW}・食べ物 ${l110s.bagF}）`, 4.5); });
// ---- 集落の人 ----
// いちばん近い出口の向きと、おおよその距離
function l8nWay(id) { const k = L8N_EXITS.findIndex(E => E.id === id), l = level8n.exits.filter(s => s.ex === k).map(s => [Math.hypot(s.x - cam.x, s.y - cam.y), s]).sort((a, b) => a[0] - b[0])[0]; if (!l) return null; let a = Math.atan2(l[1].y - cam.y, l[1].x - cam.x) - cam.a; a = Math.atan2(Math.sin(a), Math.cos(a)); return `${Math.abs(a) < .6 ? '今、君が向いているほう' : Math.abs(a) > 2.5 ? '君の、真後ろのほう' : a > 0 ? '君の、右手のほう' : '君の、左手のほう'}に、${Math.max(1, Math.round(l[0] * 2.5 / 10)) * 10} メートルくらい`; }
l8nUse('l8ntalk', '[E] 話しかける', (s, L) => {
  const n = s.role + s.camp, c = L.talk[n] = (L.talk[n] || 0) + 1, N = { guide: '道案内の人', elder: '椅子の人', trade: '荷物番の人' }[s.role];
  if (s.role === 'guide') l8nTalkWrap(async () => {
    if (c === 1) await say(N, 'やあ、旅の人。ここまで、よく来たね。\nこの通路は、どこへでもつながっている。……多すぎて、困るくらいだ。');
    for (;;) { const k = await ask(['駅へ行きたい', '階段のことを聞く', '下水道のことを聞く', 'もう行く'], N, 'どこか、探している場所があるのかい。'); if (k === 3) break;
      if (k === 0) { const q = l8nWay('small'); await say(N, q ? `電車の駅なら、身をかがめて入る、小さなトンネルだ。\n${q}。まっすぐは行けないから、回り道になるよ。` : '駅へ行く小さなトンネルは、今は見つからないんだ。'); } if (k === 1) { const q = l8nWay('stair'); await say(N, `時刻表の貼ってある階段も、駅に出ることがある。${q ? '\n' + q + '。' : ''}\n……ただ、上っても、また同じ通路に出ることもあってね。`); } if (k === 2) await say(N, '下水には、入っちゃいけない。流された人は、誰も戻ってこない。\n「真っ暗で、何も無い所に落ちる」と……それだけ、無線で聞いた。'); }
    await say(N, '気をつけて。声が聞こえたら、立ち止まればいい。向こうからは、来ないから。');
  }); else if (s.role === 'elder') l8nTalkWrap(async () => {
    const t = [['ときどき、声が聞こえるだろう。獣のような、金属のような。\n……長くここにいるが、姿を見た者は、ひとりもいない。', '見に行った者は、いた。戻ってきた者が、いないだけだ。'], ['水なら、壁から染み出しているのを飲むといい。\nただし、壁がきれいな所だけだ。黒くぬめっている所は、腹を壊す。'], ['ここには、扉がいくつもある。桃色の扉、石の扉、' + (l20Has('Level 569 η') ? '塩の扉。' : '鉄の扉。') + '\n金色の扉を見た、と言う者もいる。私は、信じていないがね。'], ['歩き続けていると、無かったはずの廊下が見つかる。\n……壁のほうが、私たちを見ているのかもしれん。'], ['休んでいきなさい。急ぐ旅でも、ないだろう。']]; for (const q of t[Math.min(c - 1, t.length - 1)]) await say(N, q);
  }); else l8nTalkWrap(async () => {
    if (L.gave[n]) { await say(N, '荷物は軽いほうがいい。……でも、水だけは、多めに持って。'); return; } await say(N, 'あなた、鞄が軽そう。\n困ったときは、お互いさま。……どれか、持っていって。'); const k = await ask(['食べ物', '電池', '遠慮する'], N, 'どれにする？'); if (k === 2) return say(N, 'そう。気が変わったら、いつでも。'); L.gave[n] = true; if (k) addBattery(.6); else { l110s.bagF += 2; l110Save(); } rustle(); await say(N, k ? 'ライトは大事。洞窟のほうは、灯りが少ないから。' : '缶詰を二つ。……味は、期待しないで。');
  });
});
