// ---------- Level 28（Stormstone Keep：嵐が石砦） ----------
// ・深い藍色の空の下、青い森の谷。真ん中の丘に、廃墟の砦がある。ここには、青い鎧の騎士がひとりだけいる。敵ではない
// ・嵐は、騎士の不安や悲しみから生まれる（l28.fear → w.storm）。話し相手がいれば、嵐は静まる。放っておくと、また強くなる
// ・物語（l28.act）：0 出会い（中庭）→ 1 サラと電話（広間）→ 2 鎧の中と、外の世界（庭の長椅子）→ 3 名前（見張り台）→ 4 そのあと（自由に話せる）
// ・安全地帯の外は、嵐が石の黒い地面。1 度目は騎士が引き戻してくれる。2 度目（または騎士に会う前）は爆発して、テープは途切れる
// ・出口：騎士と約束して教えてもらう（広間の棚の、カビの生えたパン → Level ZH 338）
// ・結末「ここで暮らす」：act 4 で「ここに残る」を選ぶ。l28Life が、砦での一生を順に映し、最後は騎士がカメラを回す
// ・進み具合・付けた名前・結末は localStorage（brrec-keep）に残り、次に来たとき、騎士は覚えている。結末のあとの砦（stage 5）には、石碑が立っている
// ・入口：Level 5 の青い田園の絵 ／ Level 14 で本当に遠くまで歩く ／ Level ZH 338 の通気口
let level28 = null, l28 = null;
const K28_SAVE = 'brrec-keep', k28Load = () => { try { return JSON.parse(localStorage.getItem(K28_SAVE)) || {}; } catch (e) { return {}; } };
const k28Store = o => { l28.s = { ...l28.s, ...o }; try { localStorage.setItem(K28_SAVE, JSON.stringify(l28.s)); } catch (e) { /* 残せなくても遊べる */ } };
// 騎士の居場所（丘の上の座標）と、そこまでの道
const K28_AT = { gate: [0, 5.2, Math.PI / 2], hall: [-.35, -5.45, 0], bench: [-6.35, 2.42, Math.PI / 2], deck: [-10.35, -6.6, Math.PI], grave: [2.4, 4.6, .75], door: [0, -3.5, -Math.PI / 2] };
const K28_WAY = { hall: [[0, 0], [0, -3.6], [-.35, -5.45]], bench: [[0, -3.6], [0, -1], [-3.6, 1.5], [-4.5, 2.1], [-4.5, 2.85], [-6.35, 2.85], [-6.35, 2.42]], deck: [[-6.35, 2.85], [-4.5, 2.85], [-4.5, 1.6], [-8.6, 1.75], [-10, 1.75], [-10, -3.7], [-10.35, -6.6]], back: [[-10, -3.7], [-10, 1.75], [-8.6, 1.75], [-4.5, 1.6], [-4.5, 2.85], [-6.35, 2.85], [-6.35, 2.42]] };

function enterLevel28(how) {
  const seed = levelSeed(); level28 = buildLevel28(seed); const w = level28; w.seed = seed; world = w; scene = 'level28';
  animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1;
  const s = k28Load(), L = l28 = { s, msg: {}, t: 0, act: s.act || 0, fear: .7, h: 0, boltT: 5, pulled: 0, black: 0, away: 0, walk: 0, busy: false, dead: false, mode: 'story', goal: null, look: null, humT: 0, wet: false };
  if (s.end) L.act = 5; w.stage = s.end ? 5 : s.name ? 1 : 0; k28Dress(w);
  w.knight = { x: 0, y: 0, a: 0, walk: 0, amt: 0, sit: 0, bow: 0, clutch: 0, reach: 0, look: 0, path: null, at: '' }; k28Put(L.act === 5 ? 'grave' : L.act === 2 ? 'hall' : L.act === 3 ? 'bench' : 'gate');
  if (L.act === 1) k28Walk('hall'); if (L.act === 2) k28Walk('bench'); if (L.act === 3) k28Walk('deck');
  if (L.act === 0) w.knight.clutch = 1; if (L.act >= 4) { L.fear = s.end ? 0 : .5; L.back = !s.end; } w.storm = L.fear;
  setLevelName('LEVEL 28'); saveProgress('level28');
  placePlayer(how === 'rewind' && L.act ? { x: 128, y: 136, a: -Math.PI / 2 } : w.spawn); L.h = cam.h = k28Ground(w, cam.x, cam.y) + w.eye; L.px = cam.x; L.py = cam.y;
  l28Audio(); if (humGain) humGain.gain.setTargetAtTime(0, actx.currentTime, .4);
  state = 'transition'; doGlitch(.4); fadeTo(0, 2.6); setTimeout(() => { if (scene === 'level28' && l28 === L && state === 'transition' && !L.busy) state = 'game'; }, 1000);
  const msg = how === 'rewind' ? '……テープはここから続いている。藍色の空だ。' : how === 'paint' ? '絵の具の匂いが消えて、風の匂いがした。……絵の中の丘に、立っている。' : how === 'vent' ? '管の先は、草の上だった。振り返っても、通気口は無い。' : how === 'far' ? 'いつのまにか、木の色が変わっていた。赤い森は、もう、どこにも無い。' : '空が、深い藍色をしている。丘の上に、古い砦が見える。';
  setTimeout(() => { if (scene === 'level28' && l28 === L) toast(msg, 6); }, 1800);
}
function k28Put(id) { const k = level28.knight, p = K28_AT[id]; k.x = K28.C + p[0]; k.y = K28.C + p[1]; k.a = p[2]; k.at = id; k.path = null; k.sit = id === 'bench' ? 1 : 0; k.amt = 0; k.hidden = false; }
function k28Walk(to, way = to) { const k = level28.knight; k.path = K28_WAY[way].map(p => [K28.C + p[0], K28.C + p[1]]); k.to = to; k.at = ''; }
const l28Say = (id, s, sec = 5) => { if (l28.msg[id]) return false; l28.msg[id] = true; toast(s, sec); return true; };
const l28Name = () => l28.s.name || '青い騎士';

// ---------- 音：谷の風・遠い雷・耳鳴り・ときどき鳴る旋律 ----------
let l28Snd = null;
function l28Audio() {
  if (!actx || l28Snd) return;
  const loop = (type, freq, q) => { const s = actx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const f = actx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = actx.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(bus); s.start(); return { g, f }; };
  const o = actx.createOscillator(), g = actx.createGain(); o.type = 'sine'; o.frequency.value = 3150; g.gain.value = 0; o.connect(g); g.connect(bus); o.start(); const m = actx.createGain(); m.gain.value = 0; m.connect(bus);
  l28Snd = { wind: loop('bandpass', 320, .6), low: loop('lowpass', 90, 1), ring: { g }, mus: { g: m } };
}
function l28Quiet() { talkAbort(); if (l28Snd) for (const k in l28Snd) l28Snd[k].g.gain.setTargetAtTime(0, actx.currentTime, .3); }
function l28Step() {
  const X = cam.x - 128, Y = cam.y - 128, kd = level28.kd[(cam.y * 2 | 0) * K28.N + (cam.x * 2 | 0)];
  if (k28In(X, Y) || kd === 2) { noiseHit(.07, 'lowpass', 520, 1, .3); noiseHit(.05, 'bandpass', 2100 + Math.random() * 500, 2, .05, .002); } else if (kd === 3) { noiseHit(.09, 'bandpass', 3200, 2, .16, .002); noiseHit(.1, 'lowpass', 300, 1, .3); } else if (kd === 1) { noiseHit(.12, 'bandpass', 1300, 1, .14, .01); noiseHit(.1, 'lowpass', 260, 1, .24); } else { noiseHit(.2, 'bandpass', 2300 + Math.random() * 600, .8, .1, .03); noiseHit(.12, 'lowpass', 210, 1, .2); }
}
function l28Thunder(vol, near) { noiseHit(near ? 3.2 : 4.2, 'lowpass', near ? 260 : 85, .8, vol, near ? .02 : .5); if (near) noiseHit(.5, 'bandpass', 1500, .6, vol * .8, .005); setTimeout(() => { if (scene === 'level28') noiseHit(3, 'lowpass', 70, 1, vol * .7, .6); }, 700); }
function l28Clank(v = .1) { noiseHit(.05, 'bandpass', 2400 + Math.random() * 900, 7, v, .002); noiseHit(.09, 'bandpass', 780 + Math.random() * 160, 5, v * .9, .003); }
// 小さな竪琴のような旋律。[半音, 拍]（基準は D）
const L28_TUNE = [[0, 0], [7, 1], [12, 2], [15, 3], [14, 4.5], [12, 5], [10, 6], [7, 7], [-4, 8], [3, 9], [8, 10], [12, 11], [10, 12.5], [8, 13], [7, 14], [3, 15], [-2, 16], [5, 17], [10, 18], [14, 19], [12, 20.5], [10, 21], [8, 22], [10, 23], [0, 24], [7, 25], [12, 26], [15, 27], [19, 28], [17, 29], [15, 30], [12, 31]];
function l28Music(rounds = 1, vol = .5, beat = .62) {
  if (!actx || !l28Snd) return; const t0 = actx.currentTime + .1, G = l28Snd.mus.g; G.gain.cancelScheduledValues(t0); G.gain.setTargetAtTime(vol, t0, .3);
  for (let r = 0; r < rounds; r++) for (const [n, b] of L28_TUNE) { const t = t0 + (r * 32 + b) * beat, f = 293.66 * Math.pow(2, n / 12); for (const [m, v, d] of [[1, .1, 2.6], [2, .03, 1.4], [3, .012, .7]]) { const o = actx.createOscillator(), g = actx.createGain(); o.type = 'sine'; o.frequency.value = f * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0004, t + d); o.connect(g); g.connect(G); o.start(t); o.stop(t + d + .05); } }
}

// ---------- 毎フレーム ----------
function updateLevel28(dt) {
  if (!l28 || !level28) return;
  const w = level28, L = l28, k = w.knight, X = cam.x - K28.C, Y = cam.y - K28.C, r = Math.hypot(X, Y), inn = k28In(X, Y); w.t += dt; L.t += dt;
  if (!animFn && !L.dead) { L.h += (k28Ground(w, cam.x, cam.y) + (L.eye || w.eye) + (inn ? .012 : 0) - L.h) * (1 - Math.exp(-dt * 12)); cam.h = L.h; }
  // ---- 嵐 ----
  w.storm += (L.fear - w.storm) * (1 - Math.exp(-dt * (L.fear < w.storm ? .35 : .8))); w.flash = Math.max(0, w.flash - dt * 4.5); w.warm = (w.warm || 0) + ((L.warm || 0) - (w.warm || 0)) * (1 - Math.exp(-dt * .3));
  for (const b of w.bolts) b.t -= dt; w.bolts = w.bolts.filter(b => b.t > 0);
  if ((L.boltT -= dt) < 0) {
    const s = w.storm; L.boltT = s < .06 ? 6 : (1.6 + Math.random() * 7) / (.25 + s * 1.5);
    if (s >= .06) { const a = Math.random() * 6.2832, d = 94 + Math.random() * 16; w.bolts.push({ x: K28.C + Math.cos(a) * d, y: K28.C + Math.sin(a) * d, seed: Math.random() * 1e9 | 0, t: .32 }); w.flash = Math.max(w.flash, .12 + s * .34); setTimeout(() => { if (scene === 'level28' && l28 === L) l28Thunder(.1 + s * .4); }, 500 + Math.random() * 900); }
  }
  if (l28Snd) { const n = actx.currentTime, s = w.storm; l28Snd.wind.g.gain.setTargetAtTime((.06 + s * .16) * (inn ? .3 : 1) * (1 + .4 * Math.sin(w.t * .5)), n, .4); l28Snd.wind.f.frequency.setTargetAtTime(280 + s * 240 + 60 * Math.sin(w.t * .37), n, .5); l28Snd.low.g.gain.setTargetAtTime(.04 + s * .22, n, .5); const kd = Math.hypot(k.x - cam.x, k.y - cam.y); l28Snd.ring.g.gain.setTargetAtTime(k.hidden ? 0 : Math.max(0, k.clutch - .3) * .012 * Math.max(0, 1 - kd / 12), n, .3); }
  k28Move(w, k, dt); for (const s of w.sprites) if (s.mp) s.z = k28Ground(w, s.x, s.y);
  if (state === 'talk' && L.look !== false && !k.hidden) { const a = Math.atan2(k.y - cam.y, k.x - cam.x), d = Math.atan2(Math.sin(a - cam.a), Math.cos(a - cam.a)); cam.a += d * (1 - Math.exp(-dt * 4)); cam.pitch += ((TALK.items ? -62 : -30) - cam.pitch) * (1 - Math.exp(-dt * 3)); }
  else if (state === 'game' && L.wasTalk) { cam.pitch *= Math.exp(-dt * 5); if (Math.abs(cam.pitch) < 1) L.wasTalk = false; } if (state === 'talk') L.wasTalk = true;
  if (state !== 'game') return;
  const moved = Math.hypot(cam.x - L.px, cam.y - L.py); L.walk += moved; L.px = cam.x; L.py = cam.y; moveMul = L.slow || 1;
  const kd = Math.hypot(k.x - cam.x, k.y - cam.y);
  if (L.mode === 'story') {
    // ---- 騎士の気持ち：話し相手がいなくなると、また不安になる ----
    if (L.act === 0) { L.fear = .7 + .15 * Math.sin(w.t * .2); k.clutch += ((kd > 4.5 ? 1 : .35) - k.clutch) * (1 - Math.exp(-dt * 2)); if (kd < 3.4 && k.at) return l28Meet(); }
    else if (L.act < 4) { L.away = Math.max(0, L.away + (kd > 24 ? dt : -dt * 4)); L.fear = Math.min(.95, (L.act === 3 ? .55 : .24) + Math.min(.6, L.away / 60)); k.clutch += ((L.away > 8 || L.act === 3 && k.at ? .85 : 0) - k.clutch) * (1 - Math.exp(-dt * 1.5)); if (L.away > 12) l28Say('away', '遠くで、雷が鳴りはじめた。……砦に、誰かをひとりで残してきた。', 5.5); }
    else if (L.back) { if (kd < 3.6) return l28Return(); }
    else { L.fear = 0; k.clutch *= 1 - dt; }
    if (L.act === 5 && kd < 3 && !L.msg.after) { L.msg.after = true; return l28After(); }
    // ---- 気づき ----
    if (L.walk > 5) l28Say('sky', '太陽も、月も無い。なのに、真上から光が降りてくる。地面まで、暗い青だ。', 5.5);
    if (L.walk > 18) l28Say('tree', '木も草も、青く染まっている。葉をこすると、油のような匂いがした。……よく燃えそうだ。火は、使わないほうがいい。', 6);
    if (L.act === 0 && r < 15) l28Say('keep', '砦の中庭に、青い鎧が見える。……頭を、抱えている。', 5.5);
    if (r > 52 && Math.abs(Y) + Math.abs(X) > 60 && L.walk > 40) l28Say('edge0', '木々の向こうに、信じられないほど高く、細い山が並んでいる。頂は、霧の中だ。', 5);
    if (r > K28.SAFE - 9) l28Say('edge', '森の先は、黒い石の地面だ。……ぱちぱちと、小さくはぜる音がする。踏み込まないほうがいい。', 6);
    if (w.kd[(cam.y * 2 | 0) * K28.N + (cam.x * 2 | 0)] === 3) { L.black += moved; if (L.black > .1 && L.black < .4 && Math.random() < .2) noiseHit(.04, 'bandpass', 4200, 3, .2, .001); if (L.black > 1) return l28Stone(); } else L.black = Math.max(0, L.black - dt);
  }
  setPrompt(useLabel());
}
// 騎士の動き：道をたどって歩く。離れすぎると、立ち止まって待つ
function k28Move(w, k, dt) {
  const s = w.sprites.find(q => q.id === 'k28talk') || (w.sprites.push({ w: .3, h: .3, tex: l61Smoke[0], hidden: true, r: 0, use: 'k28talk', id: 'k28talk', x: 0, y: 0 }), w.sprites[w.sprites.length - 1]); s.x = k.hidden ? -99 : k.x; s.y = k.y;
  for (const q of w.sprites) if (q.id) q.use = l28.mode !== 'story' && q.id !== l28.goal ? '' : q.id;   // 結末の場面では、目的の物だけに反応する
  const turn = a => { const d = Math.atan2(Math.sin(a - k.a), Math.cos(a - k.a)); k.a += d * (1 - Math.exp(-dt * 4.5)); return Math.abs(d); }, near = Math.hypot(cam.x - k.x, cam.y - k.y); let go = 0;
  if (k.path) {
    k.sit = Math.max(0, k.sit - dt * 2);
    if (!k.path.length) { k.path = null; k.at = k.to; } else {
      const [x, y] = k.path[0], dx = x - k.x, dy = y - k.y, d = Math.hypot(dx, dy);
      if (d < .05) k.path.shift(); else if (near > 9 && l28.mode === 'story') turn(Math.atan2(cam.y - k.y, cam.x - k.x)); else if (!(near < .5 && ((cam.x - k.x) * dx + (cam.y - k.y) * dy) > 0)) { const last = k.path.length === 1 && k.to === 'bench'; if (last || turn(Math.atan2(dy, dx)) < 1) { const v = Math.min(d, dt * (k.v || 1.05)); k.x += dx / d * v; k.y += dy / d * v; go = 1; } }
    }
  } else if (k.at) { const p = K28_AT[k.at]; k.sit += ((k.at === 'bench' ? 1 : 0) - k.sit) * (1 - Math.exp(-dt * 4)); if (state === 'talk' && k.at !== 'bench' && l28.look !== false) turn(Math.atan2(cam.y - k.y, cam.x - k.x)); else turn(p[2]); }
  const b = Math.floor(k.walk / Math.PI); k.amt += (go - k.amt) * (1 - Math.exp(-dt * 8)); if (go) k.walk += dt * 7.2 * (k.v || 1); if (go && Math.floor(k.walk / Math.PI) !== b && near < 14) l28Clank(.11 * (1 - near / 14));
  const a = Math.atan2(cam.y - k.y, cam.x - k.x) - k.a, l = Math.atan2(Math.sin(a), Math.cos(a)); k.look += ((near < 6 && Math.abs(l) < 1.9 && k.clutch < .5 && !k.away ? Math.max(-1, Math.min(1, l)) : 0) - k.look) * (1 - Math.exp(-dt * 3));
}

// ---------- 会話 ----------
// 会話の途中で階層を移ったら、続きは捨てる
async function l28Talk(fn) { const L = l28; if (state === 'talk') return; talkOpen(); L.busy = true; await fn(level28.knight, L); if (l28 !== L || scene !== 'level28') return; L.busy = false; L.look = null; if (TALK.on) talkClose(); L.px = cam.x; L.py = cam.y; }
const kSay = t => say(l28Name(), t), kAsk = (t, list) => ask(list, l28Name(), t), nar = t => say('', t);
const l28Wait = sec => new Promise(done => { const L = l28; setTimeout(() => { if (l28 === L && scene === 'level28') done(); }, sec * 1000); });

// 出会い
const l28Meet = () => l28Talk(async (k, L) => {
  L.act = 1;
  await kSay('……来ないでくれ。頼む。');
  await nar('鎧の人は、両手で兜を押さえていた。その指が震えるたびに、遠くの山で雷が鳴る。');
  await kSay('……いや。違う。行かないでくれ。\n……人の声を聞くのが、久しぶりで。うまく、話せない。');
  const c = await kAsk('君は……人間、なのか。', ['「大丈夫。ここにいるよ」', '「あなたは、誰？」', '「この嵐は……あなたが？」']);
  if (c === 0) { L.fear = .3; await kSay('……ここにいる。\n……ああ。その言い方は、とても、いい。'); }
  else if (c === 1) { await kSay('誰でもない。名前が無いんだ。\nはじめに来た人は、私を「青い騎士」と呼んだ。見たままだ。'); L.fear = .3; }
  else { await kSay('……そうだ。私が怖いと思うと、頭の中で耳鳴りがする。それから、雷が聞こえる。'); await kSay('止め方は、ひとつしか知らない。誰かと、話すことだ。'); L.fear = .3; }
  k.clutch = 0; await nar('山を転がり落ちていた青い雲が、少しずつ、ほどけていく。');
  await kSay('この丘のまわりは、安全だ。君を傷つけたくない。\nだが、森の外の黒い地面には、踏み込まないでくれ。あれは「嵐が石」。踏むだけで、谷が吹き飛ぶ。');
  await kSay('……よければ、少しだけ、いてくれないか。\n中へ。灯りがあるんだ。');
  k28Store({ act: 1 }); k28Walk('hall');
});
// 広間：サラと電話
const l28Hall = () => l28Talk(async (k, L) => {
  await kSay('そのランタンは、サラのものだ。\nいちばん初めに、ここへ落ちてきた人。壁の絵を見つめていたら、草の上にいたと言っていた。');
  await kSay('サラは、たくさんのことを教えてくれた。ここが「バックルーム」という場所の一部だということ。よそにも人がいて、町があること。電話の使い方。');
  await kSay('それから、私に「さようなら」を教えて、出ていった。');
  const c = await kAsk('……私は、彼女の電話を盗んだ。もう一度、声が聞きたくて。\nでも、電池が、もう無い。', ['カメラの電池を分ける', '「どうして、盗んだの？」', '黙って、となりに立つ']);
  if (c === 1) { await kSay('怖かったんだ。彼女が行ってしまったら、私は、また誰でもなくなる。\n君が私の声を聞くから、私はここにいる。……誰も聞かなければ、ただの古い鎧だ。'); }
  if (c === 2) { k.look = 0; await nar('しばらく、どちらも何も言わなかった。ランタンの火だけが、小さく揺れている。'); await kSay('……ありがとう。急かさないでいてくれて。'); }
  if (c !== 0 && vlight.battery > .45) { const d = await kAsk('……', ['カメラの電池を分ける', '今は、やめておく']); if (d === 0) await l28Phone(k, L); else await kSay('いいんだ。君にも、灯りは要る。'); }
  else if (c === 0) { if (vlight.battery > .45) await l28Phone(k, L); else await kSay('……いや。君の電池も、もう残り少ない。気持ちだけで、十分だ。'); }
  await kSay('……そうだ。庭がある。何も変わらない場所だが、花だけは咲く。\n見せたい。');
  L.act = 2; k28Store({ act: 2 }); k28Walk('bench');
});
async function l28Phone(k, L) {
  vlight.battery = Math.max(.1, vlight.battery - .35); k28Store({ charge: true }); k.reach = 1; blip(1900, .05, 'sine', .05); await nar('カメラの電池を、一つ外して渡した。\n騎士の指は、大きすぎて、なかなかうまく入らない。');
  k.reach = 0; blip(1320, .15, 'sine', .06); setTimeout(() => blip(1760, .25, 'sine', .06), 160); await nar('画面が、光った。');
  await kSay('……ついた。\n……ひとつ、知らないものがある。「メモ」。私に、宛てたものだ。');
  l28Music(1, .32); await say('サラのメモ', '「盗んだつもりでいるでしょう。ちがうよ。置いていくの。\nあなたが、ひとりのとき、これで誰かの声を聞けるように」', '');
  await say('サラのメモ', '「名前のことは、ごめんね。わたしがつけたら、あなたはずっと、わたしを待ってしまうから。\n次に来た人に、つけてもらって。きっと、いい名前だよ」', '');
  k.bow = 1; await kSay('…………。'); L.fear = .12; await nar('兜の奥から、雨のような音がした。\n外では、雷が止んでいる。'); k.bow = 0;
}
// 庭：鎧の中と、外の世界
const l28Bench = () => l28Talk(async (k, L) => {
  await kSay('ここには、昼も夜も無い。何かが変わることも、ほとんど無い。\nだから、時間というものが、よく分からないんだ。');
  const c = await kAsk('君は、時間とは、何だと思う？', ['「終わりがあること」', '「誰かを待つこと」', '「分からない」']);
  await kSay(['終わり。……そうか。それなら、私には無いものだ。\n少し、うらやましい。', '待つこと。……それなら、私は、よく知っていた。', '……よかった。君にも、分からないのか。'][c]);
  await kSay('サラは、外の話をしてくれた。Level 4 には、窓と机のある部屋。Level 6.1 には、古い音楽の流れる、小さな酒場。Level 11 には、終わらない街。\n……いつか、住んでみたい。');
  const d = await kAsk('だが、私のような者が、人のそばにいて、いいのだろうか。\n……見てくれ。', ['兜の中を、のぞく', '「見なくても、いいよ」']);
  if (d === 0) { k.bow = .8; await nar('面頬の奥は、暗かった。\n顔は無い。喉も、胸も。鎧の内側を、風が、静かに通り抜けていく。'); await kSay('体も、心臓も、名前も無い。人の形をした、何かだ。'); k.bow = 0; }
  else await kSay('……そうか。\n中には、何も無いんだ。体も、心臓も、名前も。それでも、見なくていいと言うのか。');
  const e = await kAsk('怖く、ないのか。', ['「怖くないよ」', '「少し、怖い。でも、ここにいる」', '「声が、ちゃんと聞こえてる」']);
  await kSay(['……ふふ。いや、すまない。今のは、笑ったんだと思う。', '……正直な人だ。怖いのに、いてくれるのか。そのほうが、ずっと、うれしい。', '声。……そうだ。君が、私に声をくれた。'][e]);
  L.fear = .4; w28Flash(.5); l28Thunder(.35); await nar('そのとき、山の向こうで、雷が鳴った。');
  await kSay('……ああ。まただ。楽しいと思うと、すぐに、そのあとのことを考えてしまう。\n君も、いつか、帰る。');
  await kSay('来てくれ。見張り台へ。……君に、頼みたいことがある。'); L.act = 3; k28Store({ act: 3 }); k28Walk('deck');
});
const w28Flash = v => { const w = level28; w.flash = Math.max(w.flash, v); const a = Math.random() * 6.28; w.bolts.push({ x: 128 + Math.cos(a) * 98, y: 128 + Math.sin(a) * 98, seed: Math.random() * 1e9 | 0, t: .35 }); };
// 見張り台：名前
const l28Deck = () => l28Talk(async (k, L) => {
  L.look = false; L.fear = 1; k.clutch = .8; w28Flash(.8); l28Thunder(.55); await nar('谷の果てで、終わりの無い青い雲が、生き物のように山を転がり落ちてくる。\n細い霧の指が、何マイルも先から、こちらへ伸びていた。');
  await kSay('きれいで、恐ろしいだろう。\n……あれが、私だ。私の寂しさだ。何度も、何度も、ここへ戻ってくる。');
  L.look = null; w28Flash(.6); l28Thunder(.5); const c = await kAsk('君が帰ったら、私は、また誰でもなくなる。……それが、怖い。', ['手を取る', '「それでも、あなたは、ここにいる」', '「一緒に、聞いているよ」']);
  k.clutch = 0; if (c === 0) k.reach = 1; await nar(['鉄の手袋は、冷たかった。けれど、握り返す力は、とても、弱くて、優しかった。', '騎士は、長いあいだ、その言葉を聞いていた。', 'ふたりで、雷を数えた。ひとつ。ふたつ。……三つ目は、なかなか来なかった。'][c]); L.fear = .45;
  await kSay('……頼みが、あるんだ。\n名前が、ほしい。人の名前だ。サラのような、きれいな名前。'); k.reach = 0; await l28Naming(k, L, true);
  L.fear = 0; L.act = 4; level28.stage = 1; k28Dress(level28); k28Store({ act: 4 }); l28Music(1, .45);
  await nar('風が、止んだ。\n山にかかっていた雲が、ひとつずつ、ほどけていく。'); await kSay('……静かだ。\nこんなに静かな空を、私は、知らない。');
  await kSay('私は、庭にいる。いつでも、話しかけてくれ。\n君が帰りたくなったときも。……ちゃんと、言ってくれ。'); k28Walk('bench', 'back');
});
const L28_NAMES = ['ナギ', 'アオイ', 'ソラ', 'リヒト', 'ハル'];
async function l28Naming(k, L, first) {
  for (;;) {
    const i = await ask([...L28_NAMES.map(n => `「${n}」`), '自分で考える'], '', 'どんな名前を、贈ろう。'); let n = L28_NAMES[i]; if (i === L28_NAMES.length) { n = await askText('名前（12 文字まで）'); if (!n) continue; }
    if (await ask(['うなずく', '考え直す'], '', `「${n}」。……この名前で、いいだろうか。`) === 1) continue; k28Store({ name: n });
    await say('', `「${n}」と、呼んだ。`); k.bow = .7; await kSay(`……${n}。`); await kSay(`${n}。……${n}。\nこれが、私か。私の、名前か。`); k.bow = 0; if (first) await kSay('……ありがとう。名前があるというのは、こんなに、あたたかいのか。'); return;
  }
}
// 帰ってきた
const l28Return = () => { l28.back = false; return l28Talk(async (k, L) => { k.clutch = 0; await kSay(L.s.left ? '……帰ってきた。\n本当に、帰ってきてくれたのか。' : '……戻ってきてくれたのか。'); L.fear = 0; await kSay(`${L.s.name}だ。覚えているか。君が、くれた名前だ。\n……毎日、声に出していた。忘れないように。`); await nar('遠くの雷が、聞こえなくなった。'); k28Store({ left: false }); k28Walk('bench'); }); };

// ---------- 自由に話す ----------
const l28Free = () => l28Talk(async (k, L) => {
  for (;;) {
    const c = await kAsk(pick(['ああ、君か。……何を話そう。', '花が、また一つ咲いた。', '今日は、とても静かだ。']), ['サラのこと', 'この砦のこと', '名前を付け直す', '帰り道のこと', 'ここに、残ること', '「また、あとで」']);
    if (c === 0) { await kSay('歌を、うたう人だった。音程は、あまり合っていなかったと思う。比べるものが、無いのだが。'); await kSay('彼女が無事か、私には分からない。……けれど、恨んではいない。もう、待つのとは、違う気持ちだ。'); if (!L.s.charge && vlight.battery > .45 && await kAsk('……電話の電池は、まだ、切れたままだ。', ['カメラの電池を分ける', '今は、やめておく']) === 0) { await l28Phone(k, L); L.fear = 0; } }
    else if (c === 1) { await kSay('誰が建てたのか、私も知らない。気がついたら、ここに立っていた。この鎧で。'); await kSay('木も草も、よく燃える。火は使わないでくれ。煙は青くて、毒がある。\n山は、すべて嵐が石だ。雷が落ちるたびに、また増える。……私が怖がったぶんだけ、あの山は高い。'); }
    else if (c === 2) { await kSay('……もっといいのを、思いついたのか？'); await l28Naming(k, L); }
    else if (c === 3) { if (await l28Exit(k, L)) return; }
    else if (c === 4) { if (await l28Stay(k, L)) return; }
    else { await kSay('ああ。……また、あとで。\nいい言葉だ。'); return; }
  }
});
// 帰り道：約束と引き換えに教える
async function l28Exit(k, L) {
  if (L.s.told) { await kSay('広間の棚の、カビの生えたパンだ。……ゆっくりで、いい。'); return false; }
  L.fear = .25; await kSay('……そうか。\n帰りたいと思うのは、悪いことじゃない。君には、君の場所がある。');
  await kSay('道はある。でも、秘密なんだ。\nたくさんの人が一度に来たら、私は、きっと怖くなる。そうしたら……嵐が、人を傷つける。');
  if (await kAsk('誰にも言わないと、約束してくれるか。', ['約束する', '……約束は、できない']) === 1) { await kSay('……正直だな。いいんだ。\n約束できると思ったときに、また、聞いてくれ。'); L.fear = 0; return false; }
  await kSay('ありがとう。……広間の棚に、パンが一つある。サラが置いていった、カビの生えたパンだ。'); await kSay('あれを食べると、眠くなる。目が覚めたら、よそにいる。寒い、大きな店の中だ。\n彼女は、そうやって、出ていった。'); L.fear = 0; k28Store({ told: true }); await kSay('……行く前に、もう一度、声を聞かせてくれ。'); return false;
}

// ---------- 砦を出る ----------
const l28Bread = () => l28Talk(async (k, L) => {
  if (!L.s.told) { await nar('青緑色のカビに覆われた、硬いパン。ここにある、たった一つの食べ物だ。\n……食べる気には、なれない。'); return; }
  if (await ask(['パンを食べる（砦を出る）', 'まだ、ここにいる'], '', 'カビの生えたパン。……食べれば、ここを出られる。') === 1) return;
  if (L.act === 5) { await nar('パンを、口に入れた。'); return l28Leave(); }
  k28Put('door'); l28Clank(.15); await nar('振り向くと、戸口に、騎士が立っていた。'); L.fear = .3; await kSay('……見送っても、いいか。');
  const c = await kAsk('サラのときは、できなかったんだ。', ['「また、来るよ」', '「元気で」', `「${L.s.name}。……さようなら」`]);
  await kSay([`……その言葉を、持っていてもいいか。\n守れなくても、いいから。`, '元気。……ああ。やってみる。', '……うん。さようなら。\n今度は、ちゃんと言えた。'][c]); L.fear = .08; l28Music(1, .4);
  await kSay(`覚えていてくれ。この丘に、${L.s.name}という名前の騎士がいたことを。`); await nar('パンは、土の味がした。\nまぶたが、重くなる。……雷は、鳴らなかった。'); return l28Leave();
});
async function l28Leave() { const L = l28; k28Store({ left: true }); talkHide(); state = 'transition'; fadeTo(1, 2.2); await l28Wait(2.8); fxFilter = ''; moveMul = 1; enterLevel338('keep'); }

// ---------- 嵐が石を踏む ----------
function l28Stone() {
  const L = l28, w = level28; L.black = 0; const safe = (L.act > 0 && L.act < 5 && !L.pulled) || cheat.god; L.pulled++; state = 'transition'; setPrompt(''); L.busy = true; w.flash = 1.6; l28Thunder(.8, true); doGlitch(.8);
  if (safe) { toast('足もとの石が、青白く光った。――誰かが、腕を強く引いた。', 4); fadeTo(1, .35, '#dfe8ff'); setTimeout(() => { if (scene !== 'level28' || l28 !== L) return; placePlayer({ x: 128, y: 176, a: -Math.PI / 2 }); L.h = cam.h = k28Ground(w, cam.x, cam.y) + w.eye; L.px = cam.x; L.py = cam.y; L.busy = false; state = 'game'; fadeTo(0, 2, '#dfe8ff'); toast('丘のふもとに、倒れていた。耳の奥に、鎧の鳴る音と、震えた声が残っている。\n「……頼む。もう、行かないでくれ。次は、間に合わない」', 8); }, 2200); return; }
  L.dead = true; let t = 0; const h0 = cam.h; animFn = dt => { t += dt; cam.h = h0 + Math.min(2.4, t * 2.4); cam.pitch = Math.sin(t * 9) * 26; cam.a += dt * 2; w.flash = 1.8; }; for (const s of [250, 600, 1000]) setTimeout(() => { if (scene === 'level28') l28Thunder(.9, true); }, s); fadeTo(1, 1.5, '#e6ecff');
  setTimeout(() => { if (scene !== 'level28' || l28 !== L) return; animFn = null; fadeTo(1, .2); unlockMouse(); showMsg('<div>SIGNAL LOST</div><div class="jp">黒い石が光り、谷の端まで、爆発が連なっていった。<br>最後の音声には、遠くで誰かが叫ぶ声が残っている。</div><div class="k">PRESS ENTER</div>', () => MP.active ? enterLevel28('rewind') : backToTitle()); }, 2200);
}

// ---------- 結末「ここで暮らす」 ----------
async function l28Stay(k, L) {
  await kSay('……残る。……ここに？'); await kSay('食べ物も、朝も無い。迷い込む人も、めったに来ない。もう、外へは戻れないかもしれない。\n君は、君の時間を、ぜんぶ、ここに置いていくことになる。');
  const c = await kAsk('それでも……いいのか。', ['「ここで、暮らすよ」', '……もう少し、考える']); if (c === 1) { await kSay('それがいい。……考えてくれただけで、うれしい。'); return false; }
  k.bow = .8; await kSay('…………。'); k.bow = 0; await kSay('……ひとつだけ、言わせてくれ。\n「おかえり」。サラに教わったのに、使ったことが、なかったんだ。'); await l28Life(k, L); return true;
}
// 砦での一日を始める：stage に合わせて砦を整え、立ち位置を決めて、明るくする。goal の物を調べると先へ進む
async function l28Day(o) {
  const L = l28, w = level28; talkHide(); state = 'transition'; fadeTo(1, 1.8); await l28Wait(2); w.stage = o.stage; k28Dress(w); L.warm = o.warm || 0; w.warm = L.warm; w.storm = 0; L.fear = 0; L.eye = o.eye || 0; L.slow = o.slow || 1; k28Put(o.k); placePlayer({ x: 128 + o.p[0], y: 128 + o.p[1], a: o.p[2] }); L.h = cam.h = k28Ground(w, cam.x, cam.y) + (L.eye || w.eye); L.px = cam.x; L.py = cam.y;
  TALK.on = true; state = 'talk'; L.look = false; for (const s of o.text) await nar(s); talkHide(); state = 'transition'; fadeTo(0, 2.4); await l28Wait(1.2);
  if (o.goal) { state = 'game'; lockMouse(); toast(o.hint, 6); for (const g of o.goal) await new Promise(done => { L.goal = g; L.goalDone = done; }); L.goal = null; }
}
const l28Goal = id => { const L = l28; if (L.goal !== id) return false; const f = L.goalDone; L.goal = L.goalDone = null; setPrompt(''); f(); return true; };
async function l28Life(k, L) {
  L.mode = 'life'; const N = l28Name();
  // ---- はじめのころ ----
  await l28Day({ stage: 2, k: 'bench', p: [3.4, 1.2, .5], text: ['それから、砦で暮らした。', `いくつの夜が過ぎたのかは、分からない。夜が、無いからだ。\n不思議と、腹も空かなかった。${N}は、「谷が、君を気に入ったんだ」と言った。`], goal: ['k28well', 'k28garden'], hint: '井戸で水を汲んで、庭の花にやろう。' });
  l28Music(1, .32); talkOpen(); L.look = null; await nar('水をやると、花は、少しだけ首を上げた。'); await kSay('君が来てから、増えたんだ。私だけのときは、五本しか咲かなかった。'); await kSay('……今日は、君の話を聞かせてくれ。どんな小さなことでもいい。雨の日の、靴のこととか。');
  const a = await ask(['好きだった食べ物の話', '帰り道の夕焼けの話', '会いたい人の話'], '', '何を話そう。'); await kSay(['味、というものを、君の言葉で覚えた。……たぶん、私の好物は、それだ。', '空が、赤くなるのか。……燃えているのではなくて？\n……見てみたいな。君と。', '……その人は、幸せだ。\n君に、こんなふうに思い出してもらえるのだから。'][a]);
  // ---- 長い時間 ----
  await l28Day({ stage: 3, k: 'hall', p: [-.4, -3.6, -1.75], text: ['嵐は、一度も来なかった。', '壁に、印をつけることにした。眠って、目が覚めたら、一本。\nそれを、ふたりで「一日」と呼んだ。'], goal: ['k28tally'], hint: '広間の壁に、今日の一本を刻もう。' });
  noiseHit(.25, 'bandpass', 2600, 4, .2, .01); talkOpen(); L.look = null; await nar('石で、一本。……もう、何本目だろう。'); await kSay('……君の手は、変わっていくんだな。\n髪も。声も、少し。'); await kSay('私は、変わらない。それが、ときどき、さびしい。\nでも、君が変わるたびに、覚えることが増える。……それは、うれしい。');
  const b = await kAsk('……後悔は、していないか。', ['「していないよ」', '「たまに。でも、ここがいい」']); await kSay(['……そうか。……そうか。', '……うん。たまには、していい。\nそういう日は、私が、たくさん話そう。'][b]);
  // ---- 最後のころ ----
  await l28Day({ stage: 4, k: 'deck', p: [-8.7, 3.0, -2.3], eye: .45, slow: .52, text: ['壁の印は、もう、書く場所が無い。', '階段が、少し、長くなった。'], goal: ['k28talk'], hint: `見張り台で、${N}が待っている。ゆっくり、上ろう。` });
  l28Music(2, .4, .74); talkOpen(); L.look = false; await kSay('来たな。……ほら、つかまって。'); await nar('ふたりで、谷を見た。\n山の頂を隠していた雲は、もう、どこにも無い。'); await kSay('雷の音を、忘れてしまった。\n……君が、忘れさせてくれた。');
  const c = await ask(['「楽しかったね」', '「名前、気に入ってる？」', '何も言わず、もたれる'], '', '風が、あたたかい。'); L.look = null; await kSay(['ああ。……楽しかった。\n楽しいと言ったあとに、怖くならなかったのは、はじめてだ。', `${N}。……今でも、毎日、うれしい。\n君が呼ぶときが、いちばん、いい。`, '……重くない。鎧だから。\nいつまででも、こうしていられる。'][c]); await kSay('……少し、眠るといい。\n大丈夫だ。私は、ここにいる。'); L.look = false; await nar('空が、ほんの少し、明るくなった気がした。');
  // ---- そのあと：騎士がカメラを回す ----
  L.mode = 'after'; talkHide(); state = 'transition'; fadeTo(1, 3.5); await l28Wait(4); L.slow = 1; L.eye = .55; w28Shot([-.6, -6.3, -2.45], 5, -30); TALK.on = true; state = 'talk'; L.look = false; doGlitch(.4); fadeTo(0, 2.5); l28Music(3, .42, .78);
  await kSay('……これで、撮れているのか。赤い点が、光っている。'); await kSay('この箱を、のぞいている、誰かへ。\n私は、嵐が石砦の騎士だ。名前は、' + N + '。……もらった名前だ。');
  await kSay('これをくれた人は、ここで暮らした。壁の印の、ぜんぶの日を。'); await nar('寝台は、きれいに整えられていた。');
  state = 'transition'; talkHide(); fadeTo(1, 1); await l28Wait(1.2); w28Shot([2.2, 6.75, -.98], 5, -62); fadeTo(0, 1.6); TALK.on = true; state = 'talk'; L.look = false; await kSay('庭が、好きな人だった。だから、ここにした。'); await kSay('泣くと、嵐になると思っていた。……でも、ならなかった。\n悲しいのに、怖くない。こんな気持ちが、あるんだな。');
  state = 'transition'; talkHide(); fadeTo(1, 1); await l28Wait(1.2); w28Shot([-10.5, -6.4, 2.75], 5, -12); level28.warm = .25; L.warm = 1; fadeTo(0, 2); TALK.on = true; state = 'talk'; L.look = false; await kSay('見てくれ。……空が、赤い。\n君の話の、とおりだ。'); await kSay('ひとりだが、ひとりではない。\n呼んでくれる声を、ぜんぶ、覚えているから。'); await kSay('……ここに、いるよ。\n嵐は、もう来ない。'); 
  noteEnd('keep'); k28Store({ end: true, left: false }); talkHide(); state = 'transition'; await l28Wait(2.5); fadeTo(1, 4); await l28Wait(4.6); if (l28Snd) l28Snd.mus.g.gain.setTargetAtTime(0, actx.currentTime, 2.5); unlockMouse();
  const e = document.createElement('div'); e.textContent = N;
  showMsg(`<div>ENDING</div><div class="jp">「 ここで暮らす 」<br><br>テープの最後には、だれかが、うれしそうに自分の名前を練習する声が<br>残っていた。――「${e.innerHTML}」</div><div class="k">Backrooms:REC　制作：かるわか<br>AI（Claude Code）で作成 ・ 非公式ファンゲーム<br><br>PRESS ENTER</div>`, () => backToTitle());
}
// 騎士が撮った映像：置いた場所から、ゆっくり見回す
function w28Shot(p, stage, pitch) { const L = l28, w = level28; w.stage = stage; k28Dress(w); w.knight.hidden = true; placePlayer({ x: 128 + p[0], y: 128 + p[1], a: p[2] }); L.h = cam.h = k28Ground(w, cam.x, cam.y) + .56; cam.pitch = pitch || 0; const a0 = p[2]; let t = 0; animFn = dt => { if (scene !== 'level28') { animFn = null; return; } t += dt; cam.a = a0 + Math.sin(t * .22) * .22; cam.h = L.h + Math.sin(t * .9) * .004; }; }

// ---------- 結末のあとに来た人へ ----------
const l28After = () => l28Talk(async (k, L) => { await kSay('……驚いた。人だ。\n大丈夫。ここは、安全だ。嵐も、もう来ない。'); await kSay(`私は、${L.s.name}。……名前を、もらったんだ。\nここで暮らした、人に。`); await kSay('ゆっくりしていってくれ。話し相手がいるのは、いつだって、うれしい。\n……よければ、花を、見てやってくれ。'); k28Walk2(); });
function k28Walk2() { level28.knight.at = 'grave'; }
const l28AfterFree = () => l28Talk(async (k, L) => {
  for (;;) { const c = await kAsk('何か、聞きたいことは？', ['ここで暮らした人のこと', 'さびしくない？', '帰り道のこと', '「また、あとで」']);
    if (c === 0) { await kSay('よく笑う人だった。井戸で水を汲むのが下手で、いつも、半分こぼしていた。'); await kSay('夕焼けの話を、何度も聞いた。だから、私は、見る前から、あの赤を知っていた。'); }
    else if (c === 1) { await kSay('さびしい。……とても。\nでも、さびしいのは、いたからだ。何も無かったころには、戻りたくない。'); }
    else if (c === 2) { await kSay('広間の棚の、カビの生えたパンだ。食べると、よその店の中で目が覚める。\n……誰にも、言わないでくれ。約束だ。'); k28Store({ told: true }); }
    else { await kSay('ああ。……また、あとで。\nあの人の、口ぐせだった。'); return; } }
});

// ---------- 調べる ----------
const k28Use = (id, label, use) => { SPRITE_LABEL[id] = () => { const L = l28; if (!L || L.busy && L.mode === 'story') return ''; return L.mode === 'life' ? L.goal === id ? (typeof label === 'function' ? label(L) : label) : '' : L.mode === 'story' ? (typeof label === 'function' ? label(L) : label) : ''; }; SPRITE_USE[id] = s => { if (!SPRITE_LABEL[id]()) return; if (l28.mode === 'life') return void l28Goal(id); use(s); }; };
k28Use('k28talk', L => L.mode === 'life' ? '[E] となりに、腰かける' : level28.knight.at && L.act > 0 ? `[E] ${L.s.name || '騎士'}と話す` : '', () => { const L = l28, at = level28.knight.at; if (L.act === 1 && at === 'hall') l28Hall(); else if (L.act === 2 && at === 'bench') l28Bench(); else if (L.act === 3 && at === 'deck') l28Deck(); else if (L.act === 4) l28Free(); else if (L.act === 5) l28AfterFree(); });
k28Use('k28bread', '[E] カビの生えたパンを見る', () => l28Bread());
k28Use('k28lamp', '[E] ランタンを見る', () => toast(l28.act < 2 ? '電池式のランタン。……持ち手に、かすれた字で「サラ」と書いてある。' : 'サラのランタン。火ではなく、電池の灯りだ。ずいぶん長く、つけたままになっている。', 5));
k28Use('k28bed', '[E] 寝台を見る', () => toast(l28.act === 5 ? 'きれいに整えられた寝台。枕もとに、青い花が一輪、置いてある。' : 'きちんと畳まれた毛布。使われた跡が無い。……彼は、眠らないのだ。', 5));
k28Use('k28tally', L => L.mode === 'life' ? '[E] 今日の一本を刻む' : '[E] 壁の印を見る', () => toast(l28.act === 5 ? '壁いっぱいの、五本ずつの印。いちばん端の一本だけ、ほかより深く、ていねいに刻んである。' : '五本だけ、引っかいたような印がある。数えるのを、すぐにやめてしまったらしい。', 5.5));
k28Use('k28tap', '[E] 壁掛けと手紙を見る', () => openReader([`<h2>担当者様</h2><p>前に来てくれた人と、最後に会ってから、どれくらい経ったのか分かりません。ここでは、時間を知る方法が無いのです。</p><p>もう亡くなってしまったのかもしれません。私のことを、忘れてしまったのかもしれません。</p><p>私は、ただの怪物で、バックルームが生んだものにすぎないのかもしれません。それでも、会いたいのです。</p>`, `<p>もし、彼女の仲間がこれを見つけたら、伝えてください。私は、元気です。嵐は……ときどきです。</p><p>来るときは、電話の電池を持ってきてくれると、助かります。</p><p style="text-align:right">死にかけた鎧の騎士</p><p>追伸　電話を借りたままで、ごめんなさい。</p>`], 0));
k28Use('k28well', L => L.mode === 'life' ? '[E] 水を汲む' : '[E] 井戸をのぞく', () => toast('暗い水に、藍色の空が映っている。……自分の顔のうしろを、雲が流れていく。', 5));
k28Use('k28garden', L => L.mode === 'life' ? '[E] 花に水をやる' : '[E] 庭を見る', () => toast(level28.stage === 0 ? '石で囲われた、小さな庭。青い草の間に、何度も植え直した跡がある。' : level28.stage === 5 ? '庭は、花でいっぱいだ。水は、今日も、きちんとやってある。' : '小さな花が、咲きはじめている。さっきまでは、無かった。', 5));
k28Use('k28view', '[E] 谷を見渡す', () => toast(level28.storm > .3 ? '山肌を、青い雲が転がり落ちてくる。生きているみたいだ。……雷は、鎧の人が震えるたびに鳴る。' : '森も、山も、静かだ。風の音しかしない。', 5));
k28Use('k28grave', '[E] 石碑の前に立つ', () => l28Talk(async (k, L) => { L.look = false; await nar('小さな石碑だ。名前は、刻まれていない。\n「ここで暮らし、私に名前をくれた人」'); const c = await ask(['手を合わせる', 'この砦の物語を、はじめから見る', '離れる'], '', '青い花が、風に揺れている。'); if (c === 0) await nar('……どこかで、うれしそうに名前を練習する声が、聞こえた気がした。'); if (c === 1 && await ask(['はじめから見る', 'やめておく'], '', 'テープを巻き戻すと、付けた名前も、結末の記録も、消える。') === 0) { try { localStorage.removeItem(K28_SAVE); } catch (e) { /* 無視 */ } talkHide(); state = 'transition'; fadeTo(1, 1); await l28Wait(1.3); enterLevel28('paint'); } }));
