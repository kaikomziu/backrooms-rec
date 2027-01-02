// ---------- Level -753η（古の浴場） ----------
// ・古代ローマやギリシャ風の、どこまでも続く石の建物。外の光が入り、いつも明るい。異常な存在はいない
// ・大浴場・円形劇場・天幕の広場・食堂・トイレ・工房。噴水の水は飲める
// ・入口：Level 8η・3008η・420η・64η・6.1η・178η（各階層の側に書いてある）
// ・出口：浴場で潜る（178η）／窓から身を乗り出す・光の門（420η）／細い廊下の先（8η）／食堂に長居（6.1・6.1η）。ほかは行き先ができると現れる
let levelm753n = null, vm753nL = null;

function enterLevelm753n(how) {
  const w = levelm753n = buildLevelm753n(levelSeed()); w.seed = lastSeed; world = w; scene = 'levelm753n';
  setLevelName('LEVEL -753η'); saveProgress('levelm753n');
  const bath = /178/.test(how || '');
  vm753nL = { t: 0, msg: {}, took: {}, quiet: 0, eat: 0, water: 0, busy: false, narrow: 0 };
  placePlayer(bath ? w.spawnBath : w.spawn);
  animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1; vlight.on = false; setPrompt('');
  state = 'transition'; doGlitch(.5); fadeTo(0, 2);
  const L = vm753nL; setTimeout(() => { if (vm753nL === L && state === 'transition' && !L.busy) state = 'game'; }, 1000);
  const msg = how === 'rewind' ? '……テープは、ここから続いている。' : bath ? '湯の底を抜けた先は、広い石の浴場だった。' : '石の柱が並んでいる。どこかで、水の落ちる音がする。';
  setTimeout(() => { if (vm753nL === L && scene === 'levelm753n') { L.quiet = L.t + 5; toast(msg, 5); } }, 1800);
}
const vm753nSay = (id, s, sec = 5) => { const L = vm753nL; if (L.msg[id] || L.quiet > L.t) return; L.msg[id] = 1; L.quiet = L.t + sec + 1; toast(s, sec); };
function vm753nGo(to, text) {
  const L = vm753nL; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); if (TALK.on) talkClose(); toast(text, 4); fadeTo(1, 1.8);
  setTimeout(() => { if (vm753nL === L && scene === 'levelm753n') { fxFilter = ''; moveMul = 1; l20Go(to, 'l753'); } }, 2600);
}

function updateLevelm753n(dt) {
  const L = vm753nL, w = levelm753n; if (!L || !w) return; L.t += dt; if (state !== 'game') return;
  const { P } = R753;
  // 1 区画ぶんを越えたら、同じ形の所へ送り返す
  for (const k of ['x', 'y']) { if (cam[k] < P) cam[k] += P; else if (cam[k] >= P * 2) cam[k] -= P; }
  const lx = cam.x - P, ly = cam.y - P;
  const bath = lx >= 2 && lx < 14 && ly >= 2 && ly < 14, theater = lx >= 18 && lx < 30 && ly >= 2 && ly < 14, plaza = lx >= 2 && lx < 14 && ly >= 18 && ly < 30, canteen = lx >= 18 && lx < 30 && ly >= 18 && ly < 24;
  if (bath) vm753nSay('bath', '何百人も入れそうな湯舟。見上げると、格子に彫られた丸天井。てっぺんの穴から、光が落ちている。……湯を沸かしている仕掛けは、どこにも無い。', 6);
  if (theater) vm753nSay('theater', '円い客席の劇場。舞台の声は、いちばん後ろまで届きそうだ。', 5);
  if (plaza) vm753nSay('plaza', '広場に天幕が張ってある。下の箱の中身は、ときどき勝手に増えるらしい。', 5);
  // 食堂に長く居ると、料理の匂いの違う店に迷いこむ
  if (canteen) {
    vm753nSay('canteen', '机には、できたての料理が並んでいる。作った人の姿は無い。', 5);
    L.eat += dt;
    if (L.eat > 45) vm753nSay('stay', '長く居すぎた気がする。……料理の匂いに、知らない匂いが混じってきた。', 5);
    const to = ['Level 6.1 η', 'Level 6.1'].filter(n => l20Has(n));
    if (L.eat > 90 && to.length && !L.busy) return vm753nGo(to[Math.random() * to.length | 0], 'まばたきをすると、机の向こうの景色が、別の店に変わっていた。');
  } else L.eat = Math.max(0, L.eat - dt * .5);
  // 細い廊下：奥まで進み続ける
  const narrow = lx >= 27 && lx < 30 && ly >= 26 && ly < 30;
  if (narrow) { vm753nSay('narrow', '肩が擦れるほど細い廊下。奥は暗くて、どこまでも続いているように見える。', 4.5); if (lx > 29 && ly < 27.4 && l20Has('Level 8 η') && !L.busy) return vm753nGo('Level 8 η', '歩き続けるうちに、壁の石が、コンクリートに変わっていた。'); }
  if ((L.drip = (L.drip || 0) - dt) < 0) { L.drip = bath ? .5 + Math.random() : 2 + Math.random() * 3; noiseHit(bath ? .35 : .12, 'bandpass', 900 + Math.random() * 900, 7, bath ? .05 : .022, .004); }
  setPrompt(useLabel());
}

// ---------- 触れる物 ----------
const VM753N_LABEL = { bath: '[E] 湯舟に近づく', fountain: '[E] 噴水の水を飲む', food: '[E] 料理を食べる', kitchen: '[E] かまどをのぞく', stage: '[E] 舞台で手を叩く', toilet: '[E] 手を洗う', factory: '[E] 作業台を調べる', window: '[E] 窓から身を乗り出す', portal: '[E] 光の門をくぐる', door: '[E] 木の扉を開ける', climb: '[E] 壁をよじ登る', down: '[E] 地下への階段を下りる' };
SPRITE_LABEL.vm753n = s => { const L = vm753nL; if (!L || L.busy) return ''; return s.o === 'supply' ? (L.took[s.id] > L.t ? '' : '[E] 箱の中を調べる') : VM753N_LABEL[s.o] || ''; };
const VM753N_ITEM = ['アーモンドウォーターの瓶', '焼きたての平たいパン', '干した果物', '清潔な布', '石鹸', '油を入れた小瓶とランプ', '羊毛の毛布', '刻印の読めない銅貨'];
async function vm753nBath() {
  const L = vm753nL; talkOpen(); const can = l20Has('Level 178 η');
  const opts = ['湯に浸かる', ...(can ? ['頭まで潜る'] : []), 'やめる']; const k = await ask(opts, '', '湯はぬるく、かすかに甘い匂いがする。'); if (vm753nL !== L) return; if (TALK.on) talkClose();
  if (opts[k] === '湯に浸かる') { fadeTo(1, 1.2, '#e8f4f0'); setTimeout(() => { if (vm753nL !== L) return; fadeTo(0, 1.6, '#e8f4f0'); toast('肩まで浸かった。……体の重さと、傷の痛みが、少しずつ抜けていく。', 5); }, 1500); }
  else if (opts[k] === '頭まで潜る') vm753nGo('Level 178 η', '潜って目を開けると、底の方に、提灯の明かりが揺れていた。');
}
SPRITE_USE.vm753n = s => {
  const L = vm753nL; if (!L || L.busy) return;
  if (s.o === 'bath') vm753nBath();
  else if (s.o === 'supply') { if (L.took[s.id] > L.t) return; L.took[s.id] = L.t + 120; rustle(); toast(`${VM753N_ITEM[Math.random() * VM753N_ITEM.length | 0]}を見つけた。`, 4); }
  else if (s.o === 'fountain') { noiseHit(.5, 'bandpass', 1200, 3, .08, .05); toast(++L.water % 5 === 0 ? 'アーモンドウォーターだ。……少しだけ、金属の味がする。飲みすぎないほうがいい。' : 'アーモンドウォーターだ。冷たくて、気持ちが落ち着く。', 4.5); }
  else if (s.o === 'food') { rustle(); toast(['まだ温かい煮込み。香草の匂いがする。', '蜂蜜のかかった菓子。甘い。', '塩気の強い魚の料理。パンが欲しくなる。', 'ぶどうの汁。少し渋い。'][Math.random() * 4 | 0], 4); }
  else if (s.o === 'kitchen') toast('かまどの火は、薪も無いのに消えない。持ち込んだ材料を、料理することもできそうだ。', 5);
  else if (s.o === 'stage') { noiseHit(.15, 'bandpass', 1500, 2, .3, .002); setTimeout(() => noiseHit(.2, 'bandpass', 1400, 3, .12, .01), 260); setTimeout(() => noiseHit(.25, 'bandpass', 1300, 4, .05, .02), 520); toast('手を叩くと、客席が何度も打ち返した。……拍手のように聞こえた。', 4.5); }
  else if (s.o === 'toilet') { noiseHit(.9, 'highpass', 2200, 1, .07, .1); toast('石の溝を、水が流れ続けている。手を洗った。', 4); }
  else if (s.o === 'factory') toast('歯車と、薬瓶と、打ちかけの金属の板。だれかが、ここを小さな工房にしていたらしい。', 5);
  else if (s.o === 'window') vm753nGo('Level 420 η', '窓から身を乗り出した。……下は、白くて何も無かった。');
  else if (s.o === 'portal') vm753nGo('Level 420 η', '光の膜は、水のように冷たかった。');
  else if (s.o === 'door') vm753nGo('Level 966 η', '木の扉の向こうは、石ではない廊下だった。');
  else if (s.o === 'climb') vm753nGo('Level 6 η', '壁の上から身を乗り出すと、体が向こう側へ落ちた。');
  else if (s.o === 'down') vm753nGo('Level 4009', '階段を下りるにつれて、光が届かなくなった。');
};
