// ---------- Level 420η（古代の草原） ----------
// ・どこまでも平らな草原。川・湖・湿地・森が点々とあり、馬の群れが走っている。10〜20℃ で、ときどき、おだやかな雨が降る
// ・いろいろな人が、だれが上ということもなく、いっしょに暮らしている。市では、物と物を取りかえてくれる。危険な生き物は近づいてこない
// ・「自分のものにする」「従わせる」という考えを押し通すと、笑顔が消え、三度目で、別の階層へ送り出される（戦いにはならない）
// ・木を集めて運ぶと、食堂・鳥居・弓道場を、みんなで建てられる（l420Build）
// ・入口：Level 20η の列車 ／ Level 3008η の光る枠 ／ Level 14η から落ちる ／ Level 394η の小屋
// ・出口：L420_OUT（行き先の階層がまだ無いものは出ない。作ると現れる）／ 光る枠 → Level 3008η ／ 長くとどまると稀に駅が現れて → Level 20η
let level420 = null, l420 = null, l420Snd = null;
const L420_OUT = {
  force: { to: ['Level 40 η', 'Level 4049 η'], x: 'だれも、怒鳴らなかった。ただ、草原のほうが、静かに遠ざかっていった。' },
  home: { to: ['The Frontrooms'], x: '台所の音。窓の外の車。……思い出のはずの音が、すぐ耳もとで聞こえた。' },
  forest: { to: ['Level 93 η'], x: '木々の間隔が、いつのまにか変わっている。……来た道の木が、一本も見つからない。' },
  dine: { to: ['Level 6.1 η'], x: '顔を上げると、食堂の壁が、さっきより遠い。……知らない店の匂いがする。' },
  white: { to: ['Level 46 η'], x: '白い面に体を押しつけると、冷たい布のように、ゆっくり沈みこんだ。' },
  torii: { to: ['Level 178 η'], x: '鳥居をくぐった。……足音が、一歩ぶん、遅れて聞こえた。' },
  yu: { to: ['Level 178 η', 'Level -753 η'], x: '湯の中で、まぶたが落ちた。……お湯の底が、なくなった。' },
  archery: { to: ['Level 519 η'], x: '戸を開けると、磨かれた長い廊下が、奥へ続いていた。' },
  wheat: { to: ['Level 995 η'], x: '麦の穂が、同じ向きに、いっせいに頭を下げた。……道が、一本だけ開いている。' },
  honest: { to: ['Level 200 η', 'Level 1216 η'], x: '石の戸が、音もなく開いた。中から、あたたかい風が吹いてくる。' },
  logic: { to: ['Level 28 η'], x: '石の戸が、寸分の狂いもなく開いた。中の石段は、きれいに同じ高さで並んでいる。' },
};
// その出口の行き先が、作ってあるか（kofun：塚の戸。どちらかでよい）
const l420Can = id => id === 'kofun' ? l420Can('honest') || l420Can('logic') : l20Has(L420_OUT[id].to);
const L420_GOODS = { fruit: '赤い実', wool: '羊の毛', fish: '魚', wheat: '麦の束', peat: '燃える土' };

function enterLevel420(how) {
  const seed = levelSeed(), w = buildLevel420(seed); w.seed = seed; level420 = w; world = w; scene = 'level420'; animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1;
  const L = l420 = { how, t: 0, msg: {}, walk: 0, far: 0, busy: false, wood: 0, goods: {}, dom: 0, talk: {}, gave: {}, took: {}, forest: 0, wheat: 0, yu: 0, home: 0, push: 0, white: false, rainT: 90 + Math.random() * 90, raining: false, hoof: 0, amb: 2, wolfT: 50 + Math.random() * 60, fishT: 2, h: w.eye };
  for (const s of w.props) if (s.off) { s.id = s.use; s.use = null; }
  // 馬の群れは、着いた所のまわりを、大きく輪を描いて走る
  const H0 = w.herd; Object.assign(H0, { cx: w.spawn.x, cy: w.spawn.y, R: 17.5, p: w.spawn.a + .12, run: 1, v: 2.6, t: 48 });
  w.herdB = H0.m.map(m => ({ k: m.k, x: 0, y: 0, a: 0, h: m.h, ph: m.ph, mode: 'run' })); w.wolfB = { k: 'wolf', x: 0, y: 0, a: 0, h: .5, ph: 0, mode: 'stand', wolf: true }; w.live = []; w.fish = null;
  setLevelName('LEVEL 420η'); saveProgress('level420'); let p = w.spawn; if (how === 'town') { const q = l420Free(w.zones.town.x + 1.2, w.zones.town.y + 4.2), M = L420.M; p = { x: l420B(q.x - M) + M, y: l420B(q.y - M) + M, a: -1.7 }; }
  placePlayer(p); L.px = cam.x; L.py = cam.y; l420Near(w); l420Herd(w, 0); l420Live(w, 0); l420Audio(); if (humGain) humGain.gain.setTargetAtTime(0, actx.currentTime, .5);
  state = 'transition'; doGlitch(.25); fadeTo(0, 2.2, how === 'l14n' ? '#fff' : '#000'); setTimeout(() => { if (scene === 'level420' && l420 === L && state === 'transition' && !L.busy) state = 'game'; }, 1000);
  if (how === 'l14n') { noiseHit(.5, 'lowpass', 200, 1, .5, .01); noiseHit(.9, 'bandpass', 2600, .7, .22, .03); let t = 0; animFn = dt => { t += dt; cam.h = .1 + (w.eye - .1) * Math.max(0, Math.min(1, (t - .8) / 1.6)); if (t > 2.4) animFn = null; }; L.h = .1; }
  const m = {
    train: '列車を降りると、足もとは草だった。……振り返ると、線路も列車も、もう無い。', station: '駅舎を出ると、町ではなく、草原だった。……駅は、もうどこにも見えない。',
    l3n: '枠をくぐると、段ボールの匂いが消えた。……乾いた草と、土の匂いがする。', l394: '小屋の戸を開けると、赤い花畑は無かった。……緑と枯れ草色の草原が、地平線まで続いている。',
    l14n: '乾いた草の海へ落ちた。……草が、体を受け止めてくれたらしい。どこも痛くない。', rewind: '……テープはここから続いている。風と、遠くのひづめの音。', town: '天幕と、色とりどりの布。……市の立つ、小さな町だ。',
  };
  setTimeout(() => { if (scene === 'level420' && l420 === L) toast(m[how] || '見渡すかぎりの草原だ。……地平線の近くを、馬の群れが走っていく。', 5.5); }, 1700);
}
const l420Say = (id, s, sec = 5) => { if (l420.msg[id]) return false; l420.msg[id] = true; toast(s, sec); return true; };
const l420On = s => { s.use = s.id; };
const l420Dist = (x, y) => Math.hypot(l420W(x - cam.x), l420W(y - cam.y));
// (x, y) のまわりの、立てる所。world がまだ前の階層のことは無い（入ったあとだけ呼ぶ）
function l420Free(x, y) {
  const w = level420, ok = (X, Y) => !l420Block(w, X, Y, .3) && !w.props.some(s => s.r && Math.hypot(l420W(s.x - X), l420W(s.y - Y)) < s.r + .25) && !w.all.some(b => b.solid && Math.abs(l420W((b.x0 + b.x1) / 2 - X)) < (b.x1 - b.x0) / 2 + .27 && Math.abs(l420W((b.y0 + b.y1) / 2 - Y)) < (b.y1 - b.y0) / 2 + .27);
  for (let r = 0; r < 9; r += .3) for (let k = 0; k < 12; k++) { const X = x + Math.cos(k * .5236) * r, Y = y + Math.sin(k * .5236) * r; if (ok(X, Y)) return { x: X, y: Y }; } return { x, y };
}

// ================= 音 =================
function l420Audio() {
  if (!actx) return;
  if (!l420Snd) { const loop = (type, freq, q) => { const s = actx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const f = actx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = actx.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(bus); s.start(0, Math.random()); return { f, g }; }; l420Snd = { wind: loop('bandpass', 260, .8), grass: loop('bandpass', 3000, .5), water: loop('bandpass', 1100, .7), rain: loop('highpass', 3600, .4) }; }
  // ほかの階層へ移ったら、自分で止める
  clearInterval(l420Snd.watch); l420Snd.watch = setInterval(() => { if (scene === 'level420') return; clearInterval(l420Snd.watch); for (const k of ['wind', 'grass', 'water', 'rain']) l420Snd[k].g.gain.setTargetAtTime(0, actx.currentTime, .3); }, 150);
}
function l420Step() {
  const k = l420Kind(level420, cam.x, cam.y);
  if (level420.decks.some(d => Math.abs(l420W(cam.x - (d[0] + d[2]) / 2)) < (d[2] - d[0]) / 2 && Math.abs(l420W(cam.y - (d[1] + d[3]) / 2)) < (d[3] - d[1]) / 2)) { noiseHit(.1, 'bandpass', 360 + Math.random() * 80, 4, .3); noiseHit(.08, 'lowpass', 180, 1, .22); return; }
  if (k === 6) { noiseHit(.22, 'bandpass', 900 + Math.random() * 500, 1, .2, .02); noiseHit(.3, 'bandpass', 2200, .8, .07, .06); return; } if (k === 3) { noiseHit(.2, 'bandpass', 520, 1.4, .22, .03); return; }
  if (k === 1 || k === 2) { noiseHit(.11, 'lowpass', 300, 1, .26); noiseHit(.13, 'bandpass', 1800 + Math.random() * 500, .8, .07, .01); return; }
  noiseHit(k === 4 ? .32 : .24, 'bandpass', 2300 + Math.random() * 900, .7, .11, .05); noiseHit(.13, 'lowpass', 220, 1, .18);
}

// ================= 毎フレーム =================
function updateLevel420(dt) {
  const L = l420, w = level420; if (!L || !w) return; w.t += dt; const { P, M } = L420;
  l420Herd(w, dt); l420Live(w, dt); l420Weather(w, L, dt); if (state !== 'game') return; L.t += dt;
  // 端の無い草原：区画の外へ出たら、同じ景色の反対側へ移す
  for (const k of ['x', 'y']) { const s = cam[k] < M ? P : cam[k] >= M + P ? -P : 0; if (s) { cam[k] += s; L['p' + k] += s; } }
  if (Math.hypot(cam.x - w.nx, cam.y - w.ny) > 1.5) l420Near(w);
  const moved = Math.hypot(cam.x - L.px, cam.y - L.py), k = l420Kind(w, cam.x, cam.y), Z = w.zones; L.walk += moved; L.px = cam.x; L.py = cam.y;
  const wet = k === 6 && !w.decks.some(d => Math.abs(l420W(cam.x - (d[0] + d[2]) / 2)) < (d[2] - d[0]) / 2 && Math.abs(l420W(cam.y - (d[1] + d[3]) / 2)) < (d[3] - d[1]) / 2);
  L.h += (w.eye - (wet ? .1 : 0) - L.h) * (1 - Math.exp(-dt * 5)); if (!animFn) cam.h = L.h; moveMul = wet ? .7 : k === 3 ? .85 : 1;
  // ---- 気づき ----
  if (L.walk > 9) l420Say('grass', '風が渡ると、草が波のように光る。暑くも、寒くもない。……空気が、おいしい。');
  const near = (z, r) => l420Dist(z.x, z.y) < r;
  if (near(Z.town, 17)) l420Say('town', '天幕がいくつも並び、色とりどりの布の屋根が見える。……人がいる。こちらに気づいて、手を振っている。', 6);
  else if (near(Z.camp, 13)) l420Say('camp', '焚き火の煙。羊や牛を連れた人たちが、天幕を張っている。'); else if (near(Z.lake, 17)) l420Say('lake', '湖だ。真ん中の小さな島に、木が茂っている。……細い橋が、架かっている。');
  else if (near(Z.marsh, 12)) l420Say('marsh', '足もとが、やわらかい。背の高い葦が、風に鳴っている。'); else if (near(Z.kofun, 13) || near(Z.kofun2, 12)) l420Say('kofun', '草に覆われた、丸い塚がある。……だれかが、大切に手入れをしているようだ。', 5.5);
  else if (near(Z.spring, 7)) l420Say('spring', '湯気が立っている。……石で囲まれた、温かい泉だ。'); else if (near(Z.portal, 12)) l420Say('portal', '草原の真ん中に、枠だけが立っている。中が、鏡のように光っている。', 5.5);
  if (k === 5 && L.forest > 6) l420Say('forest', '木の下は、少し涼しい。切られた薪が、きちんと積んである。'); if (Math.abs(l420B(cam.y) - w.riv(l420B(cam.x))) < 6) l420Say('river', '澄んだ川だ。砂の中に、金属のような粒が、きらきら光っている。……銀色の魚が跳ねた。', 5.5);
  // ---- 長くいると、まれに開く道 ----
  L.forest = k === 5 ? L.forest + dt : Math.max(0, L.forest - dt * .5); L.wheat = k === 4 ? L.wheat + dt : Math.max(0, L.wheat - dt * .5);
  if (L.forest > 75 && l420Can('forest') && Math.random() < dt * .006) { L.forest = 0; return l420Out('forest'); } if (L.wheat > 60 && l420Can('wheat')) { l420Say('wheat', '麦の穂が、体のまわりでこすれ合う。……ずっと、ここにいてもいい気がする。'); if (Math.random() < dt * .006) { L.wheat = 0; return l420Out('wheat'); } }
  if (L.t > 420 && !w.stn.on && l420Dist(w.stn.x, w.stn.y) > 26 && Math.random() < dt * .004) l420Station();
  // ---- 白い物：長く歩いたあと、草原にぽつんと立っている ----
  if (!L.white && L.walk > 230 && k === 0 && l420Can('white')) l420White(); if (L.white) {
    const b = w.whiteB, x = (b.x0 + b.x1) / 2, y = (b.y0 + b.y1) / 2, dx = l420W(x - cam.x), dy = l420W(y - cam.y), d = Math.hypot(dx, dy); if (d > 75) { L.white = false; b.hidden = true; b.solid = false; L.walk = 120; l420Near(w); }
    // 体を押しつけている間だけ、少しずつ沈む
    else { const on = Math.abs(dx) < .5 + .26 && Math.abs(dy) < .22 + .26 && (dx * Math.cos(cam.a) + dy * Math.sin(cam.a)) / d > .5 && (keys.KeyW || keys.ArrowUp || touchMove.y > .3); L.push = on ? L.push + dt : 0; if (d < 4) l420Say('whiteN', '継ぎ目のない、真っ白な板だ。影が、少しだけ薄い。……体を押しつけたら、どうなるだろう。', 5.5); if (L.push > 1.3) { L.white = false; L.walk = 0; b.hidden = true; b.solid = false; return l420Out('white'); } }
  }
  // ---- 鳥居：建てたあと、柱の間を通り抜ける ----
  const S = w.sites.torii; if (S.done && l420Can('torii')) { const dx = l420W(cam.x - S.x), dy = l420W(cam.y - S.y), sd = dy > 0 ? 1 : -1; if (Math.abs(dy) < 1.2 && S.sd && S.sd !== sd && Math.abs(dx) < .75) { S.sd = 0; return l420Out('torii'); } S.sd = Math.abs(dy) < 1.2 ? sd : 0; }
  if (scene === 'level420' && l420 === L && !L.busy) setPrompt(useLabel());
}
// 馬の群れ：しばらく走っては、立ち止まって草を食べる
function l420Herd(w, dt) {
  const H = w.herd; if ((H.t -= dt) < 0) { H.run = H.run ? 0 : 1; H.t = H.run ? 45 + Math.random() * 30 : 18 + Math.random() * 14; } if (!H.run && w.herdB.some(b => l420Dist(b.x, b.y) < 4)) { H.run = 1; H.t = 40; }
  H.v += ((H.run ? 2.6 : 0) - H.v) * (1 - Math.exp(-dt * 1.2)); H.p += H.v / H.R * dt;
  H.m.forEach((m, i) => { const b = w.herdB[i], p = H.p + m.u / H.R + .3, r = H.R + m.v; b.x = H.cx + Math.cos(p) * r; b.y = H.cy + Math.sin(p) * r; b.a = p + Math.PI / 2 + (H.v < .2 ? Math.sin(i * 2.4) * .7 : 0); b.mode = H.v > .25 ? 'run' : i % 3 ? 'graze' : 'stand'; b.ph += dt * H.v * 3.6; });
}
function l420Live(w, dt) {
  const L = l420, out = w.live; out.length = 0; for (const b of w.herdB) out.push(b);
  for (const b of w.beasts) {
    const d = l420Dist(b.x, b.y); if (d > 92) continue; out.push(b); if (d > 45) continue; const cow = b.k.startsWith('cow');
    if (d < 1.5 && !cow && b.v !== 1.7) { b.mode = 'run'; b.v = 1.7; b.t = 1.1; b.a = Math.atan2(l420W(b.y - cam.y), l420W(b.x - cam.x)); }
    if ((b.t -= dt) < 0) { if (b.mode !== 'run' && Math.random() < .4) { const a = Math.random() * 6.28, r = Math.random() * b.r; b.a = Math.atan2(l420W(b.y0 + Math.sin(a) * r - b.y), l420W(b.x0 + Math.cos(a) * r - b.x)); b.mode = 'run'; b.v = .4; b.t = 1.2 + Math.random() * 2; } else { b.mode = Math.random() < .65 ? 'graze' : 'stand'; b.v = 0; b.t = 4 + Math.random() * 9; } }
    if (b.mode === 'run') { const x = b.x + Math.cos(b.a) * b.v * dt, y = b.y + Math.sin(b.a) * b.v * dt; if (l420Block(w, x, y, .35) || l420Kind(w, x, y) > 5) { b.mode = 'stand'; b.v = 0; b.t = 2 + Math.random() * 3; } else { b.x = x; b.y = y; } b.ph += dt * (1 + b.v * 5); }
    if (dt && d < 9 && Math.random() < dt * .012 && state === 'game') l420Cry(b.k, 1 - d / 11);
  }
  // 狼：遠くに一頭だけ。近づく前に、いなくなる
  const o = w.wolfB; if ((L.wolfT -= dt) < 0) { if (w.wolf.on) { w.wolf.on = 0; L.wolfT = 80 + Math.random() * 90; } else { const a = Math.random() * 6.28, d = 42 + Math.random() * 10, x = cam.x + Math.cos(a) * d, y = cam.y + Math.sin(a) * d; if (l420Kind(w, x, y) === 0 && Object.values(w.zones).every(z => Math.hypot(l420W(z.x - x), l420W(z.y - y)) > 16)) { w.wolf.on = 1; o.x = x; o.y = y; o.a = a + 1.5; L.wolfT = 30; } else L.wolfT = 3; } }
  if (w.wolf.on) { if (l420Dist(o.x, o.y) < 30) { w.wolf.on = 0; L.wolfT = 100; } else out.push(o); }
  // 川の魚：ときどき跳ねる
  const f = w.fish; if (f) { f.t += dt; f.x += f.vx * dt; f.z = .75 * Math.sin(Math.min(1, f.t / .8) * Math.PI) - .12; if (f.t > .8) { w.fish = null; const d = l420Dist(f.x, f.y); if (d < 14) noiseHit(.3, 'bandpass', 1200, 1, .2 * (1 - d / 15), .01); } }
  else if ((L.fishT -= dt) < 0) { L.fishT = 2.5 + Math.random() * 5; const x = cam.x + (Math.random() - .5) * 12, y = cam.y + l420W(w.riv(l420B(x)) - cam.y); if (Math.abs(y - cam.y) < 15 && !w.decks.some(d => Math.abs(l420W(x - (d[0] + d[2]) / 2)) < 1.4)) { const s = Math.random() < .5 ? -1 : 1; w.fish = { x, y, z: 0, t: 0, vx: s * .7, f: (Math.sin(cam.a) > 0 ? s : -s) > 0 }; } }
}
function l420Cry(k, v) {
  if (k === 'sheep' || k === 'goat') { const f = k === 'sheep' ? 330 : 430; for (let i = 0; i < 7; i++) setTimeout(() => { if (scene === 'level420') blip(f + (i & 1) * 24 - i * 4, .07, 'sawtooth', .02 * v); }, i * 62); }
  else if (k.startsWith('cow')) for (let i = 0; i < 8; i++) setTimeout(() => { if (scene === 'level420') blip(118 + Math.sin(i / 7 * 3.1) * 26, .16, 'sawtooth', .022 * v); }, i * 110);
  else if (k.startsWith('horse')) { noiseHit(.5, 'bandpass', 620, 2, .1 * v, .04); noiseHit(.3, 'bandpass', 420, 2, .08 * v, .1); } else noiseHit(.16, 'lowpass', 260, 3, .22 * v, .02);
}
function l420Weather(w, L, dt) {
  if (state === 'game') { if ((L.rainT -= dt) < 0) { L.raining = !L.raining; L.rainT = L.raining ? 45 + Math.random() * 35 : 130 + Math.random() * 120; if (L.raining) l420Say('rain', '細かい雨が降ってきた。……草の匂いが、濃くなる。'); } }
  w.rain += ((L.raining ? 1 : 0) - w.rain) * (1 - Math.exp(-dt * .35)); if (w.rain < .004) w.rain = 0; if (!l420Snd || !actx) return;
  const t = actx.currentTime, g = (n, v) => l420Snd[n].g.gain.setTargetAtTime(v, t, .4), s = .7 + .3 * Math.sin(w.t * .5) * Math.sin(w.t * .21), rd = Math.max(0, Math.abs(l420W(cam.y - w.riv(l420B(cam.x)))) - 2.5), ld = Math.max(0, l420Dist(w.zones.lake.x, w.zones.lake.y) - 10);
  g('wind', .085 * s); g('grass', .02 * s); g('rain', w.rain * .05); g('water', Math.max(.11 * Math.max(0, 1 - rd / 13), .03 * Math.max(0, 1 - ld / 7)));
  if (state !== 'game') return; let hd = 99; for (const b of w.herdB) hd = Math.min(hd, l420Dist(b.x, b.y));
  if (w.herd.v > 1 && hd < 40 && (L.hoof -= dt) < 0) { L.hoof = .085 + Math.random() * .06; noiseHit(.07, 'lowpass', 130 + Math.random() * 70, 1.4, .3 * (1 - hd / 42) ** 2, .004); }
  if ((L.amb -= dt) < 0) { L.amb = .12 + Math.random() * .4; for (const f of w.fires) { const d = l420Dist(f.x, f.y); if (d < 7) noiseHit(.03, 'bandpass', 1800 + Math.random() * 2200, 2, .12 * (1 - d / 7), .002); } }
}
function l420White() {
  const w = level420, b = w.whiteB; for (let k = 0; k < 14; k++) { const a = cam.a + (Math.random() - .5) * 1.1, d = 13 + Math.random() * 9, x = cam.x + Math.cos(a) * d, y = cam.y + Math.sin(a) * d; if (l420Kind(w, x, y) !== 0 || l420Block(w, x, y, 1) || Object.values(w.zones).some(z => Math.hypot(l420W(z.x - x), l420W(z.y - y)) < 6)) continue; b.x0 = x - .5; b.x1 = x + .5; b.y0 = y - .22; b.y1 = y + .22; b.hidden = false; b.solid = true; l420.white = true; l420Near(w); l420Say('white', '……草の中に、白い物が立っている。さっきまで、無かったはずだ。', 5); return true; } return false;
}
function l420Station() {
  const w = level420; w.stn.on = true; for (const b of w.stn.bs) b.hidden = false; l420On(w.stn.use); l420Near(w); [660, 550, 440].forEach((f, i) => setTimeout(() => { if (scene === 'level420') blip(f, .7, 'sine', .035); }, i * 420));
  let a = Math.atan2(l420W(w.stn.y - cam.y), l420W(w.stn.x - cam.x)) - cam.a; a = Math.atan2(Math.sin(a), Math.cos(a)); toast(`……どこかで、駅のチャイムが鳴った。${Math.abs(a) < .8 ? '前のほう' : Math.abs(a) > 2.3 ? '後ろのほう' : a > 0 ? '右のほう' : '左のほう'}からだ。`, 6.5);
}

// ================= 出口 =================
// 作られていれば行き、無ければメッセージのあと、草原へ戻る
function l420Out(id, back, sec = 1.5) {
  const L = l420, E = L420_OUT[id], w = level420, none = id === 'force' && !l420Can(id); if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); const name = E.to.find(l20Key) || pick(E.to), B = back || { x: cam.x, y: cam.y, a: cam.a + Math.PI }; fadeTo(1, sec, id === 'white' ? '#fff' : '#000'); toast(E.x, 4.5);
  setTimeout(() => {
    if (scene !== 'level420' || l420 !== L) return; animFn = null; moveMul = 1; fxFilter = ''; if (l20Go(name, id === 'yu' ? 'yu' : 'l420')) return; if (!none) unlockMouse();
    const show = none ? (_, f) => f() : showMsg; show(`<div>${l20Name(name)}</div><div class="jp">${E.x}<br>この先（${name}）は……まだ作られていません。</div><div class="k">PRESS ENTER</div>`, () => {
      if (scene !== 'level420' || l420 !== L) return; const q = l420Free(B.x, B.y); placePlayer({ ...q, a: B.a }); L.px = cam.x; L.py = cam.y; L.h = w.eye; L.busy = false; if (id === 'force') { L.dom = 0; l420Grim(false); } l420Near(w); state = 'game'; fadeTo(0, 1.6);
      toast(id === 'force' ? '……気がつくと、草原に戻っていた。風だけが、何ごともなかったように吹いている。' : pick(['……気がつくと、草の上に立っていた。', '……風の音が戻ってきた。もとの草原だ。']), 5);
    });
  }, sec * 1000 + 900);
}
// 光る枠・駅・弓道場の戸
const l420Ex = {
  portal: ['[E] 光る枠をくぐる', () => { const L = l420, x = '枠の中は、冷たい水のようだった。……段ボールの匂いがする。'; L.busy = true; state = 'transition'; setPrompt(''); staticBurst(.5, .16); doGlitch(.6); fadeTo(1, 1); toast(x, 3.5); setTimeout(() => { if (scene !== 'level420' || l420 !== L) return; animFn = null; moveMul = 1; if (l20Go('Level 3008 η', 'l420')) return; L.busy = false; L420_OUT.portal = { to: ['Level 3008 η'], x }; l420Out('portal', null, .1); }, 1700); }],
  stn: ['[E] 電車を待つ', () => { const L = l420; L.busy = true; state = 'transition'; setPrompt(''); noiseHit(3, 'lowpass', 160, 1, .4, 1.6); fadeTo(1, 2.2); toast('遠くから、線路のないはずの草原を、列車の明かりが近づいてくる。', 4); setTimeout(() => { if (scene !== 'level420' || l420 !== L) return; animFn = null; moveMul = 1; enterLevel20n('l420'); }, 3000); }],
  archery: ['[E] 戸を開ける', () => { noiseHit(.6, 'bandpass', 420, 4, .2, .1); l420Out('archery'); }],
};
const l420Use = (id, label, use) => { SPRITE_LABEL[id] = s => !l420 || l420.busy ? '' : typeof label === 'function' ? label(s) : label; SPRITE_USE[id] = s => { if (l420 && !l420.busy) use(s, l420); }; };
l420Use('l420x', s => l420Ex[s.ex][0], s => l420Ex[s.ex][1]());

// ================= 集める・建てる =================
const l420Had = L => Object.keys(L.goods).filter(k => L.goods[k] > 0), l420List = L => l420Had(L).map(k => `${L420_GOODS[k]} ${L.goods[k]}`).join('・');
const l420Key = s => s.use + (l420B(s.x) | 0) + ',' + (l420B(s.y) | 0);
// 同じ所では、しばらく採れない
function l420Get(s, k, text, wait = 50) { const L = l420, id = l420Key(s); if (L.took[id] && L.t - L.took[id] < wait) { toast('ここは、もう十分もらった。……少し、待とう。', 3.5); return false; } L.took[id] = Math.max(.01, L.t); L.goods[k] = (L.goods[k] || 0) + 1; rustle(); toast(`${text}（持ち物：${l420List(L)}）`, 4.5); return true; }
l420Use('l420fruit', '[E] 赤い実をもぐ', s => l420Get(s, 'fruit', 'よく熟れた実を、ひとつもいだ。だれの木でもなく、みんなの木だという。'));
l420Use('l420wool', '[E] 羊の毛を拾う', s => l420Get(s, 'wool', '刈ったばかりの毛が、かごに入っている。「ご自由に」のしるしが付いている。'));
l420Use('l420wheat', '[E] 麦を刈るのを手伝う', s => { if (l420Get(s, 'wheat', '鎌を借りて、ひと抱えだけ刈った。畑の人が、一束分けてくれた。')) for (let i = 0; i < 4; i++) setTimeout(() => { if (scene === 'level420') noiseHit(.2, 'bandpass', 2600, .8, .14, .02); }, i * 260); });
l420Use('l420peat', '[E] 燃える土を分けてもらう', s => l420Get(s, 'peat', '湿地の土を切り出して、干したものだ。火にくべると、ゆっくり、長く燃える。'));
l420Use('l420fish', '[E] 川に網を入れる', (s, L) => { const id = l420Key(s); if (L.took[id] && L.t - L.took[id] < 25) return toast('網を乾かしているところだ。……少し、待とう。', 3.5); noiseHit(.5, 'bandpass', 900, 1, .24, .02); if (Math.random() < .3) { L.took[id] = L.t - 18; return toast('網は、からっぽだった。……魚の影が、笑うように逃げていく。', 4); } l420Get(s, 'fish', Math.random() < .2 ? '長くて、つるつるした魚。……うなぎだ。' : '銀色に光る、大きな鮭だ。', 25); });
l420Use('l420wood', s => `[E] 木材を運ぶ（今 ${l420.wood} 本）`, (s, L) => { if (L.wood >= 8) return toast('これ以上は、持てない。……建てる場所へ運ぼう。', 4); L.wood++; noiseHit(.16, 'bandpass', 300, 4, .3); noiseHit(.1, 'lowpass', 160, 1, .3); toast(`木材を、一本かついだ。（${L.wood} 本）`, 3); if (L.wood === 1) setTimeout(() => { if (scene === 'level420' && l420 === L && state === 'game') l420Say('site', '「ここに建てる」という札の立つ場所が、いくつかあるらしい。……町の食堂、鳥居、弓道場。', 6); }, 3200); });
const L420_SITE = { dine: ['食堂', 'みんなで食べる場所を作ろう。', '柱が立ち、藁の屋根が載った。……だれかが、もう鍋を火にかけている。'], torii: ['鳥居', '二本の柱と、二本の横木。', '赤い鳥居が、草原の真ん中に立った。……柱の間だけ、風の音が違う。'], archery: ['弓道場', '屋根と床と、矢の飛ぶ道。', '床が張られ、向こうに的が三つ並んだ。……木の、いい匂いがする。'] };
l420Use('l420site', s => { const S = level420.sites[s.site]; return S.done ? '' : `[E] ${L420_SITE[s.site][0]}を建てる（木材 ${l420.wood} / ${S.need}）`; }, (s, L) => {
  const S = level420.sites[s.site], [n, a] = L420_SITE[s.site]; if (S.done) return; if (L.wood < S.need) return toast(`「${n}　${a}」\nあと ${S.need - L.wood} 本、木材がいる。森や、町のはずれに積んである。`, 5); l420Build(s.site);
});
function l420Build(id) {
  const L = l420, w = level420, S = w.sites[id]; if (S.done || L.busy) return; L.wood = Math.max(0, L.wood - S.need); L.busy = true; state = 'transition'; setPrompt(''); toast('近くにいた人たちが、道具を持って集まってきた。', 3.4); fadeTo(1, 1); for (let k = 0; k < 9; k++) setTimeout(() => { if (scene === 'level420') noiseHit(.07, 'bandpass', 700 + (k % 3) * 160, 6, .4, .002); }, 900 + k * 230);
  setTimeout(() => { if (scene !== 'level420' || l420 !== L) return; l420Raise(S); const q = l420Free(S.use.x, S.use.y + .5); placePlayer({ ...q, a: Math.atan2(l420W(S.y - q.y), l420W(S.x - q.x)) }); L.px = cam.x; L.py = cam.y; l420Near(w); L.busy = false; state = 'game'; fadeTo(0, 1.4); toast(L420_SITE[id][2], 5.5); }, 3300);
}
function l420Raise(S) { S.done = true; for (const b of S.bs) { if (S.door && S.door.includes(b)) continue; b.hidden = false; if (b.sol) b.solid = true; } for (const b of S.mark) { b.hidden = true; b.solid = false; } S.use.use = null; if (S.table) l420On(S.table); }
l420Use('l420table', '[E] みんなと食べる', (s, L) => { const id = 'table'; if (L.took[id] && L.t - L.took[id] < 25) return toast('おなかは、いっぱいだ。……また、あとで来よう。', 3.5); L.took[id] = Math.max(.01, L.t); gulp(); if (l420Can('dine') && Math.random() < .14) return l420Out('dine'); toast(pick(['焼いた魚と、平たいパン。……知らない言葉の笑い声が、心地いい。', '麦のかゆに、赤い実の煮たもの。隣の人が、おかわりをよそってくれた。', '豆の煮込みだ。……だれも、だれがいちばん働いたかなんて、聞かない。']), 5); });
l420Use('l420bow', '[E] 弓を引く', (s, L) => {
  L.busy = true; noiseHit(.5, 'bandpass', 300, 6, .1, .3); toast('息を吸って、弓を引く。……的だけを見る。', 2); setTimeout(() => { if (scene !== 'level420' || l420 !== L) return; L.busy = false; if (state !== 'game') return; blip(190, .18, 'triangle', .12); noiseHit(.12, 'highpass', 2600, 1, .12); const S = level420.sites.archery; setTimeout(() => { if (scene === 'level420') noiseHit(.09, 'bandpass', 480, 4, .22, .002); }, 420);
    if (S.door[0].hidden && l420Can('archery') && Math.random() < .28) { S.door[0].hidden = false; l420On(S.exit); l420Near(level420); setTimeout(() => { if (scene === 'level420' && l420 === L) toast('矢が的に当たった。……後ろの壁に、さっきまで無かった戸がある。', 5.5); }, 700); } else setTimeout(() => { if (scene === 'level420' && l420 === L) toast(pick(['矢は、的の端に刺さった。だれかが、静かにうなずいた。', '矢は、土の山に消えた。……もう一度。', '真ん中に、近い。……音が、草原に広がっていく。']), 4); }, 700); }, 1900);
});

// ================= 見る・休む =================
l420Use('l420tent', '[E] 天幕をのぞく', s => toast(['毛織りの敷物と、低い食卓。だれのものか聞くと、「使う人のもの」と笑われた。', '子どもたちが、丸くなって昼寝をしている。……起こさないように、そっと戻った。', '壁ぞいに、縦笛と太鼓が並んでいる。夜になると、みんなで鳴らすらしい。', '天井の穴から、光が一筋、落ちている。中は、思ったより涼しい。', '縫いかけの布に、知らない文字と、見覚えのある文字が、並んで縫い取ってある。'][s.k], 5));
l420Use('l420fire', '[E] 火にあたる', () => toast(pick(['ぱちぱちと、薪がはぜる。……火を見ていると、言葉はいらなかった。', '火のまわりの石は、だれでも座れるように、少し多めに置いてある。']), 4.5));
l420Use('l420anvil', '[E] 金床を見る', () => { noiseHit(.2, 'bandpass', 2600, 14, .16, .002); toast('川の砂から採れる金属を、ここで打っているらしい。砂鉄に似ているが、もっと白い。', 5); });
async function l420TalkWrap(fn) { const L = l420; if (L.busy || state === 'talk') return; talkOpen(); L.busy = true; await fn(L); if (l420 !== L || scene !== 'level420') return; L.busy = false; if (TALK.on) talkClose(); L.px = cam.x; L.py = cam.y; const e = L.exit; L.exit = null; if (e) l420Out(e[0], e[1]); }
l420Use('l420home', '[E] 丸太に腰かける', () => l420TalkWrap(async L => {
  await say('', '丸太に座った。湖の水面を、風がなでていく。'); const k = await ask(['故郷のことを思い出す', '何も考えずに、水を見る', '立ち上がる'], '', '……'); if (k === 2) return; if (k === 1) return say('', '水面に、空が映っている。……どちらが上か、わからなくなるくらい、静かだ。');
  L.home++; await say('', ['帰り道の、いつもの角。夕方の、どこかの家の晩ごはんの匂い。', '玄関の鍵の音。「ただいま」と言ったときの、部屋の空気。', '名前を呼ぶ声。……顔は、もう少しで思い出せそうだ。'][(L.home - 1) % 3]); if (l420Can('home') && L.home > 1 && Math.random() < .16) { L.exit = ['home', null]; return; } await say('', '目を開けると、草原だった。……少しだけ、胸があたたかい。');
}));
l420Use('l420yu', '[E] 湯に入る', () => l420TalkWrap(async L => {
  noiseHit(.8, 'bandpass', 800, 1, .16, .05); await say('', '足を入れると、ちょうどいい熱さだ。……肩まで、つかった。'); const k = await ask(['このまま、眠ってしまう', '空を見上げる', '上がる'], '', 'まぶたが、重い。'); if (k === 2) return; if (k === 1) return say('', '湯気の向こうに、うすい水色の空。……体が、軽くなった。'); if (!l420Can('yu')) return say('', '……うとうとしていると、そっと肩をたたかれた。「のぼせるよ」。\n体の芯まで、あたたまっている。'); L.exit = ['yu', { x: level420.zones.springIn.x, y: level420.zones.springIn.y, a: Math.PI / 2 }];
}));

// ================= 話す =================
// 笑顔を消す・戻す
function l420Grim(v) { const w = level420; if (!!w.grim === v) return; w.grim = v; for (const p of w.people) { for (const b of p.smile) b.hidden = v; p.grim.hidden = !v; } l420Near(w); }
// 「支配したい」という考えを選んだとき。一度目はたしなめ、二度目で笑顔が消え、三度目で送り出される。だれも手は出さない
async function l420Dom(N) {
  const L = l420; L.dom++;
  if (L.dom === 1) return say(N, '……ここでは、土地はだれのものでもないんだ。人も、そう。\n使って、手入れをして、次の人に渡す。それだけだよ。');
  if (L.dom === 2) { l420Grim(true); await say('', '話し声が、やんだ。……まわりの人の顔から、笑みが消えている。'); return say(N, 'その考えは、ここには置いておけない。\nだれかを従わせたいのなら、いっしょには暮らせないよ。……もう、言わないでほしい。'); }
  await say(N, '……残念だ。'); await say('', 'だれも、手を上げなかった。人々は、ただ静かに背を向けた。\n足もとの草が、色を失っていく。'); L.exit = ['force', { x: level420.spawn.x, y: level420.spawn.y, a: level420.spawn.a }];
}
async function l420Sorry(N) { l420.dom = 0; l420Grim(false); await say(N, '……うん。わかってくれたなら、いいんだ。\nさあ、火のそばへおいで。冷えただろう。'); }
const L420_HELLO = [['ゴスティス！', '客人'], ['ブラーテール！', '兄弟'], ['スワードゥス、ウォドル？', '甘い水はいかが']];
const L420_NAME = { elder: '背の高い、火の番の人', elder2: '毛織りを着た人', child: '子ども', smith: '鍛冶の人', words: '言葉を集める人', greet: '手を振る人', herder: '遊牧の人', herder2: '笛を持った人', wool: '羊の世話をする人', horseman: '馬の世話をする人', farmer: '畑の人', farmer2: '背の高い、畑の人', fisher: '川の人', kofun: '塚を守る人', kofun2: '塚のそばの人', yu: '湯の番の人', carp: '大工の人', archer: '弓を作る人' };
const L420_STALL = { water: ['水売りの人', 'アーモンドウォーター'], food: ['食べ物の人', '干し肉とパン'], cell: ['道具の人', '電池'], cloth: ['布の人', '毛織りの布'] };
// 一言ずつの話。話しかけるたびに、次へ進む
const L420_LINES = {
  elder2: ['背の高い人も、低い人も、どこから来たかも、みんなばらばらだよ。\n気づいたら、同じ鍋を囲んでいた。', '決めごとは、火のまわりで話して決める。\n長引いたら、とりあえず食べる。だいたい、それで片づくんだ。'], child: ['ねえ、馬、見た？　いっぱい走ってるよ！\nさわれないけど、見てるだけで楽しいんだ。', '狼？　遠くにいるよ。でも、こっちには来ない。\nあっちはあっちで、暮らしてるんだって。'],
  smith: ['川の砂に、光る粒があっただろう。あれを集めて、溶かすんだ。\n鉄に似ているが、錆びない。……なぜかは、だれも知らない。', '作るのは、鍋と鎌と、針。\nそれ以外は、頼まれたことがないな。'], greet: ['いらっしゃい！　旅の人だね。\n市は、あっちの布の屋根。何か持っていれば、取りかえてくれるよ。', '川のほうへ行くなら、橋を渡るといい。\n鮭が上ってくるよ。網は、好きに使って。', '湯の湧く泉もある。丘のふもとだよ。\n歩き疲れたら、寄っていくといい。', ['yu', '泉では……眠らないこと。\n起きたら別の場所だった、という話を、よく聞くんだ。']],
  herder: ['草がなくなる前に、次の場所へ行く。\n戻ってくるころには、また伸びている。……急がなくていいのさ。', 'ここは、寒くも暑くもない。雨も、やさしい。\n長くいると、駅の鐘を聞いた、という人もいるよ。'], herder2: ['夜になったら、笛を吹くんだ。\n聞いたことのない曲でも、だれかが必ず、太鼓を合わせてくる。', ['forest', '森に長くいすぎないようにね。\n木の数を、数えられなくなった人がいるから。']], wool: ['この子たち、撫でられるのは好きなんだけど、知らない人は、ちょっと照れるみたい。\n……毛が欲しければ、かごから持っていって。'], horseman: ['群れの馬には、乗らない。走りたい向きに、走らせておく。\nこっちの二頭は、荷物を運ぶのを手伝ってくれているんだ。'],
  farmer: ['小麦に大麦に、豆。種は、みんなで分けて持っている。\n刈るのを手伝ってくれたら、ひと束あげるよ。', ['wheat', '麦の中で、ぼうっと立っていてはいけないよ。\n……気持ちがよすぎて、帰ってこなくなるから。']], farmer2: ['背が高いと、遠くの雨雲が、少し早く見える。それだけさ。\n……代わりに、低い所の草取りは、あの人のほうがうまい。'], fisher: ['この川には、鮭と、うなぎがいる。\n食べる分だけ、もらう。そうすれば、来年もいる。', '橋から網を入れてごらん。\n空っぽの日もある。そういう日は、豆を食べる。'],
  yu: ['いい湯だろう。……のぼせないように、ときどき声をかけるのが、私の役目でね。', ['yu', '眠らないように、気をつけて。\n……それでも眠ってしまう人は、いるんだ。']], carp: ['「とりい」という門を建てたいんだ。前に来た旅の人が、絵を描いてくれてね。\n木材が四本あれば、建てられる。', ['torii', '建ったら、くぐってみるといい。\n……どこへ出るのかは、聞かないでくれ。戻ってきた人が、いないんだ。']], archer: ['狩りの弓じゃない。的を射るだけの弓さ。\n木材が六本あれば、ちゃんとした道場が建つ。', ['archery', '静かに射ていると、後ろに、無かったはずの戸が現れることがあるそうだよ。']],
  kofun: ['ここに眠っているのは、偉い人じゃない。昔ここにいた、みんなだよ。\n草が伸びたら、だれかが刈る。それだけのことさ。', ['kofun', '戸の前に立つと、問いかけられる。\n……飾らずに、答えてごらん。']], kofun2: ['ここに座っていると、風の音がよく聞こえるんだ。\n……にぎやかな所も好きだけどね。', ['kofun', '正直に答える人と、よく考えて答える人とで、開く先が違うらしい。\nどちらも、いい答えだと思うよ。……心を閉ざした答えだけは、だめだった。']],
};
l420Use('l420talk', '[E] 話しかける', (s, L) => l420TalkWrap(async () => {
  const id = s.role === 'stall' ? s.where : s.role, c = L.talk[id] = (L.talk[id] || 0) + 1, N = s.role === 'stall' ? L420_STALL[s.where][0] : L420_NAME[s.role];
  if (level420.grim) { const k = await ask(['さっきの言葉を、取り消す', '従わないなら、力ずくで言うことを聞かせる', '何も言わずに離れる'], N, '……。\n（こちらを見ているが、笑っていない）'); if (k === 0) return l420Sorry(N); if (k === 1) return l420Dom(N); return; }
  if (!L.msg.hello) { L.msg.hello = true; const h = pick(L420_HELLO); await say(N, h[0]); await say('', `……聞いたことのない言葉だ。「${h[1]}」という意味らしい。\nすぐに、わかる言葉に言い直してくれた。`); }
  if (s.role === 'stall') return l420Trade(s, N); if (s.role === 'elder') return l420Elder(N, c); if (s.role === 'words') return l420Words(N, c);
  const t = L420_LINES[s.role].filter(q => !Array.isArray(q) || l420Can(q[0])).map(q => Array.isArray(q) ? q[1] : q); await say(N, t[(c - 1) % t.length]);
}));
async function l420Trade(s, N) {
  const L = l420, k = s.where, n = L420_STALL[k][1]; await say(N, L.talk[k] === 1 ? `ここはお金じゃなくて、取りかえっこ。\n${n}なら、何かひとつと交換だよ。` : 'また来たね。今日は、何を持ってきた？');
  for (;;) { const have = l420Had(L), opt = have.map(g => `${L420_GOODS[g]}（${L.goods[g]}）と交換`); if (k !== 'water' && l110s.bagW > 0) { have.push('W'); opt.push(`アーモンドウォーター（${l110s.bagW}）と交換`); } if (k !== 'food' && l110s.bagF > 0) { have.push('F'); opt.push(`食べ物（${l110s.bagF}）と交換`); }
    if (!have.length) { await say(N, L.gave[k] ? '持ち物が、からっぽだね。\n川の魚、木の実、麦、羊の毛。どれでも、喜んで受け取るよ。' : '何も持っていない？　……いいよ、最初の一回は、あげる。\n次は、川の魚か、木の実でも持ってきて。'); if (!L.gave[k]) { L.gave[k] = true; l420Give(k); await say('', l420GiveText(k)); } return; }
    const w = have.length > 5 ? have.slice(0, 5) : have, i = await ask([...opt.slice(0, 5), 'また今度'], N, `${n}と、どれを取りかえる？`); if (i >= w.length) return say(N, 'いつでもおいで。'); const g = w[i]; if (g === 'W') l110s.bagW--; else if (g === 'F') l110s.bagF--; else L.goods[g]--; l110Save(); l420Give(k); L.gave[k] = true; await say('', l420GiveText(k)); }
}
function l420Give(k) { rustle(); if (k === 'water') l110s.bagW++; else if (k === 'food') l110s.bagF++; else if (k === 'cell') addBattery(.6); else l420.cloth = true; l110Save(); }
const l420GiveText = k => k === 'cell' ? '電池を受け取った。ライトの残りが増えた。' : k === 'cloth' ? '毛織りの布を、肩に掛けてくれた。……軽くて、あたたかい。' : `鞄に入れた。（水 ${l110s.bagW}・食べ物 ${l110s.bagF}）`;
async function l420Elder(N, c) {
  const L = l420; await say(N, c === 1 ? 'よく来たね。座って、火にあたるといい。\nここは、だれが上ということもない場所だ。' : 'おかえり。火は、まだあたたかいよ。');
  for (;;) { const k = await ask(['ここは、どんな所？', '外へ出る道はある？', 'この土地を、自分のものにしたい', 'みんなを、従わせたい', 'もう行く'], N, '何でも、聞いてごらん。');
    if (k === 4) return say(N, '気をつけて。……風が背中を押すほうへ、行けばいい。'); if (k === 0) await say(N, '草と水と、人と獣。それだけの所さ。\n土地も道具も、みんなで使う。足りなければ、作る。余れば、分ける。');
    else if (k === 1) await say(N, pick(['草原のどこかに、光る枠が立っている。\nくぐった人は、大きな店の匂いがした、と言っていたよ。', '長くいると、駅の鐘が聞こえることがある。\n聞こえたら、音のするほうへ行ってごらん。', ...(l420Can('dine') ? ['食堂を建てるのを、手伝ってくれないか。木材が五本あればいい。\nみんなで食べていると、ふっと、いなくなる人もいるがね。'] : []), ...(l420Can('white') ? ['長く歩いた人だけが、白い板を見るという。\n……触れるなら、覚悟をしてからにしなさい。'] : []), ...(l420Can('home') ? ['湖のほとりの丸太に座ると、故郷を思い出す。\n思い出しすぎて、帰ってしまった人もいるんだ。'] : [])])); else { await l420Dom(N); if (L.dom >= 2) return; } }
}
async function l420Words(N, c) {
  if (c === 1) await say(N, 'ここの言葉は、いろんな土地の言葉が混ざっているんだ。\n……いちばん底にあるのは、とても、とても古い言葉だよ。');
  const T = [['ウォドル', '水', '「ウォーター」と、少し似ているだろう。'], ['エクウォス', '馬', '群れを見かけたら、そう呼んであげて。'], ['オウィス', '羊', '「ウール」の持ち主さ。'], ['ノクツ', '夜', '「ナイト」の、ずっと昔の姿だ。'], ['ゴスティス', '客人', '見知らぬ人も、招いた人も、同じ言葉で呼ぶ。……いい言葉だと思わないかい。']];
  for (;;) { const k = await ask([...T.map(t => `「${t[1]}」は？`), 'ありがとう'], N, 'どの言葉が、知りたい？'); if (k === T.length) return say(N, 'どういたしまして。……君の言葉も、いつか教えておくれ。'); await say(N, `${T[k][0]}。「${T[k][1]}」のことだ。\n${T[k][2]}`); if (!l420.msg.pie) { l420.msg.pie = true; await say('', '学者たちが、いろいろな言葉をさかのぼって組み立てた、文字の無いころの言葉。……それに、よく似ている。'); } }
}
// 塚の戸：三つの問い。h 正直・g 筋道・c 閉ざす
l420Use('l420kofun', () => l420Can('kofun') ? '[E] 石の戸の前に立つ' : '[E] 石の戸を見る', s => l420Can('kofun') ? l420Ask(s) : toast('大きな石で、ふさいである。……取っ手は、どこにも無い。花が、ひと束そなえてあった。', 5));
const l420Ask = s => l420TalkWrap(async L => {
  await say('', '戸の奥から、声がした。……耳ではなく、胸の中に響く声だ。', ''); const Q = [['ここまで、何を持ってきた。', ['怖さも、さびしさも、そのまま持ってきた', '見たことの記録。順番に並べれば、道がわかる', '教える必要はない']], ['道に迷ったとき、どうする。', ['迷ったと、だれかに打ち明ける', 'わかっていることと、わからないことを分ける', '人のせいにして、歩き続ける']], ['知らない者と会ったら、どうする。', ['わからないと認めて、話を聞く', '違いを比べて、どちらにも合うやり方を探す', '近づかせない']]], n = [0, 0, 0];
  for (const [q, a] of Q) n[await ask([...a], '塚の声', q)]++; if (n[2]) { await say('塚の声', '……戸は、閉ざした者には開かない。\nまた、心が決まったら来なさい。'); return; } await say('塚の声', n[0] > n[1] ? '飾らない言葉だ。……通りなさい。' : '筋の通った言葉だ。……通りなさい。'); noiseHit(1.6, 'lowpass', 140, 1, .5, .3); const h = n[0] > n[1]; L.exit = [l420Can(h ? 'honest' : 'logic') === h ? 'honest' : 'logic', { ...s.back }];   // 片方しか無ければ、あるほうへ
});
