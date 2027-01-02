// ---------- Level 6η（壊れかけの街） ----------
// ・常に夜の街。街灯はほとんど壊れている。車や自転車が乱雑に置かれ、マンホールから水の音と湯気
// ・南東の集落だけ電気が通っている。仮面の人たちは知らない言葉で話し、長居すると追い出される（けがはしない）
// ・入口：Level 5η・8η・53η・20η・-753η（各階層の側に書いてある）
// ・出口：食堂の扉（6.1η）／地下への階段（8η）。ほかは行き先ができると現れる
let level6n = null, l6nL = null;

function enterLevel6n(how) {
  const w = level6n = buildLevel6n(levelSeed()); w.seed = lastSeed; world = w; scene = 'level6n';
  setLevelName('LEVEL 6η'); saveProgress('level6n');
  l6nL = { t: 0, msg: {}, took: {}, quiet: 0, stay: 0, fume: 0, drip: 2, busy: false, fed: false };
  placePlayer(w.spawn);
  animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1; vlight.on = false; setPrompt('');
  state = 'transition'; doGlitch(.5); fadeTo(0, 2);
  const L = l6nL; setTimeout(() => { if (l6nL === L && state === 'transition' && !L.busy) state = 'game'; }, 1000);
  const msg = how === 'rewind' ? '……テープは、ここから続いている。' : '真っ暗な街だ。どこかの足もとで、水の流れる音がする。';
  setTimeout(() => { if (l6nL === L && scene === 'level6n') { L.quiet = L.t + 5; toast(msg, 5); } }, 1800);
}
const l6nSay = (id, s, sec = 5) => { const L = l6nL; if (L.msg[id] || L.quiet > L.t) return; L.msg[id] = 1; L.quiet = L.t + sec + 1; toast(s, sec); };
function l6nGo(to, text) {
  const L = l6nL; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); if (TALK.on) talkClose(); toast(text, 4); fadeTo(1, 1.8);
  setTimeout(() => { if (l6nL === L && scene === 'level6n') { fxFilter = ''; moveMul = 1; l20Go(to, 'l6n'); } }, 2600);
}

function updateLevel6n(dt) {
  const L = l6nL, w = level6n; if (!L || !w) return; L.t += dt; if (state !== 'game') return;
  const { P } = R6N;
  // 1 区画ぶんを越えたら、同じ形の所へ送り返す
  for (const k of ['x', 'y']) { if (cam[k] < P) cam[k] += P; else if (cam[k] >= P * 2) cam[k] -= P; }
  const lx = cam.x - P, ly = cam.y - P, village = lx > 22 && lx < 29 && ly > 22 && ly < 29;
  // 集落：長く居ると、追い出される
  if (village) {
    l6nSay('village', 'ここだけ電気がついている。仮面の人たちが、聞いたことのない言葉で、短く何か言った。', 5);
    L.stay += dt;
    if (L.stay > 35) l6nSay('stare', '全員の仮面が、こちらを向いている。長居しないほうがよさそうだ。', 4.5);
    if (L.stay > 55 && !L.busy) {
      L.stay = 0; L.msg.stare = 0; L.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, 1);
      setTimeout(() => { if (l6nL !== L || scene !== 'level6n') return; placePlayer({ x: P + 16.5, y: P + 25.5, a: Math.PI }); fadeTo(0, 1.6); L.busy = false; state = 'game'; toast('何本もの手に背中を押されて、通りへ出された。', 4.5); }, 1200);
    }
  } else L.stay = Math.max(0, L.stay - dt * .5);
  // 毒の湯気（東のマンホール）：吸うと、くらくらする
  const fume = Math.hypot(lx - 24.5, ly - 15.5) < .7;
  if (fume && L.fume <= 0) { L.fume = 5; doGlitch(.45); noiseHit(.3, 'bandpass', 500, 2, .14, .01); toast('湯気を吸いこんで、むせた。目の前が、ぐらりと揺れる。……離れたほうがいい。', 4); }
  L.fume -= dt; moveMul = L.fume > 2 ? .6 : 1;
  if (ly > 2 && ly < 20 && lx > 12 && lx < 20) l6nSay('road', '道は割れ、車が向きもばらばらに置かれている。人の気配は無い。', 5);
  // 区画のいちばん端の、灯りの無い道：Level 7η ができるまでは、何も起きない
  if ((lx < 1 || ly < 1) && l20Has('Level 7 η')) { L.dark = (L.dark || 0) + dt; if (L.dark > 25 && !L.busy) return l6nGo('Level 7 η', '暗いほうへ歩き続けた。……足もとで、水の音がした。'); }
  if ((L.drip -= dt) < 0) { L.drip = 2.5 + Math.random() * 3.5; noiseHit(.9, 'lowpass', 320 + Math.random() * 200, 1, .05, .2); }
  setPrompt(useLabel());
}

// ---------- 触れる物 ----------
// 石のそばに残された手帳
const L6N_DIARY = [
  '「十一日め。街の灯りは、ほとんど消えた。話せる相手がいない。」',
  '「集落の人は食べ物をくれる。言葉は分からない。お礼の言い方も分からない。自分の声を忘れそうになる。」',
  '「母の味噌汁の匂いを思い出そうとした。思い出せなかった。帰り道のことは、考えるのをやめた。」',
  '「この石のそばに座っている時間が、長くなった。立ち上がる理由が、今日は見つからない。」',
  '「これを拾った人へ。ごめんなさい。」\n字はここで終わっている。残りの頁は、すべて白い。',
];
const L6N_LABEL = { diary: '[E] 落ちている手帳を読む', despair: '[E] 石のそばに座りこむ', manhole: '[E] マンホールに耳を当てる', restaurant: '[E] レストランの扉を開ける', basement: '[E] 地下への階段を下りる', apart: '[E] アパートに入る', veranda: '[E] ベランダに出る', church: '[E] 教会の扉を開ける', cafe: '[E] 喫茶店に入る', jump: '[E] 上の階から飛び降りる', masked: '[E] 仮面の人に話しかける' };
SPRITE_LABEL.l6n = s => { const L = l6nL; if (!L || L.busy) return ''; if (s.o === 'trunk') return L.took[s.id] > L.t ? '' : '[E] 車の荷台を調べる'; if (s.o === 'stall') return L.took[s.id] > L.t ? '' : '[E] 屋台の食べ物をもらう'; return L6N_LABEL[s.o] || ''; };
const L6N_ITEM = ['アーモンドウォーターの瓶', 'アーモンドウォーターの瓶', '切れた懐中電灯', '缶詰', '片方だけの手袋', '乾いたパン', '読めない文字の地図'];
SPRITE_USE.l6n = s => {
  const L = l6nL; if (!L || L.busy) return;
  if (s.o === 'trunk') { if (L.took[s.id] > L.t) return; L.took[s.id] = L.t + 150; rustle(); toast(`${L6N_ITEM[Math.random() * L6N_ITEM.length | 0]}を見つけた。`, 4); }
  else if (s.o === 'stall') { L.took[s.id] = L.t + 150; rustle(); toast('仮面の人が、黙って包みを差し出した。中は、温かい食べ物だった。', 4.5); }
  else if (s.o === 'masked') { for (let i = 0; i < 4; i++) setTimeout(() => blip(180 + Math.random() * 160, .09, 'triangle', .045), i * 130); toast(['「……ナ・ウェル・オット？」　意味は分からない。', '首を横に振られた。通りのほうを指している。', '仮面の奥で、低く笑うような声がした。', '水の瓶を指して、指を 2 本立てた。意味は分からない。'][Math.random() * 4 | 0], 4.5); }
  else if (s.o === 'manhole') { noiseHit(1.6, 'lowpass', 500, 1, .18, .4); toast(s.bad ? '下で何かが煮えるような音。……鼻の奥が、つんと痛む。' : '深いところを、たくさんの水が流れている。', 4.5); }
  else if (s.o === 'restaurant') l6nGo('Level 6.1 η', '扉を開けると、明るい光と、料理の匂いがあふれてきた。');
  else if (s.o === 'basement') l6nGo('Level 8 η', '階段を下りきると、壁がむき出しの岩に変わっていた。');
  else if (s.o === 'apart') { if (Math.random() < .3) l6nGo('Level 167 η', '玄関を抜けると、廊下の様子が、さっきまでと違っていた。'); else toast('中は暗い廊下と、鍵のかかった部屋ばかりだった。外へ戻った。', 4); }
  else if (s.o === 'veranda') l6nGo('Level 685 η', 'ベランダに出ると、下に見えるはずの街が、無かった。');
  else if (s.o === 'church') l6nGo('Level 23 η', '重い扉を押すと、その先は、どこかの正面玄関だった。');
  else if (s.o === 'cafe') l6nGo('Level 🥞 η', 'ドアのベルが鳴った。甘い匂いがする。');
  else if (s.o === 'diary') { rustle(); readDiary('古い手帳', L6N_DIARY); }
  else if (s.o === 'despair') ask({ name: '石のそば', text: '誰もいない。ここで全部終わりにしてしまいたい、という考えが離れない。', choices: ['立ち上がる', '命を絶とうとする'] }).then(i => { if (i === 1) l6nGo('Level 666 η', '意識が遠くなる。……終わりにはならなかった。知らない夜の町にいる。'); });
  else if (s.o === 'jump') l6nGo('Level 10 η', '飛び降りた。……地面は、いつまでも来なかった。');
};
