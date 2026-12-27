// ---------- Level 6.1（The Snackrooms） ----------
// ・古めかしいバーの中。1 軒だけで、店の名前や内装は種で変わる。中は暖かく明るい
// ・頭が黒い煙の人たちがいる。客・バーテンダー・料理人。英語（フロントルームズの言葉）しか話さない
// ・注文は無料。料理人は黒い煙の中から材料を取り出し、残りは黒い炎のゴミ箱へ捨てる。料理はとてもおいしい
// ・店の物を持ち出そうとしたり、壊そうとしたりすると、店じゅうから襲われる
// ・入口：Level 6 の床のコードに引っかかって転ぶ ／ Level 11 のスナックの裏口 ／ Level -206 の「6.1」の廊下
// ・出口：表の扉・裏口（STAFF ONLY） → Level 11 ／ 物置の「-206」の下り階段 → Level -206
let level61 = null, l61 = null;

// 客のひとこと（英語と、その意味）
const L61_TALK = [
  ['Evening. Nice night for it, ain\'t it?', 'こんばんは。いい夜だね。'],
  ['Try the pie. Cherry. Best in town.', 'パイを頼んでみな。チェリーのやつ。この街でいちばんだ。'],
  ['You\'re new around here, huh? Pull up a stool.', '見ない顔だね。まあ座りなよ。'],
  ['Don\'t go poking behind the counter, pal.', 'カウンターの奥には手を出すなよ。'],
  ['My wife says the coffee here never gets cold.', '女房が言うには、ここのコーヒーは冷めないんだと。'],
  ['Somebody keeps playing that same record.', '誰かが、ずっと同じレコードをかけてる。'],
  ['Out there? Same old city, honey. Never see a soul.', '外？ いつもの街だよ。人っ子ひとり見かけないけどね。'],
  ['The back door? Sometimes it opens somewhere else.', '裏口？ たまに別の所につながるんだ。'],
  ['Down in the cellar? Pretty lights. Real pretty.', '地下かい？ きれいな光があるよ。本当に、きれいなんだ。'],
  ['Mind your manners and they\'ll mind theirs.', '行儀よくしてりゃ、向こうも行儀よくしてくれる。'],
  ['I came here for one drink. Can\'t remember when.', '一杯だけのつもりで来たんだ。いつだったかは思い出せない。'],
];
// 料理（名前・英語・説明）
const L61_MENU = [
  ['チーズバーガーとフライドポテト', 'One cheeseburger, fries on the side!', '料理人は冷蔵庫の扉の黒い煙に腕を突っ込み、生の挽き肉とチーズを取り出した。'],
  ['チェリーパイとコーヒー', 'Slice of cherry pie and a cup of joe!', '料理人は自分の煙の頭に手を入れ、焼きたてのパイをひと切れ取り出した。'],
  ['ベーコンエッグとトースト', 'Two eggs, bacon, toast — coming up!', '料理人は倉庫の扉の隙間から漏れる黒い煙の中から、卵とベーコンを取り出した。'],
  ['ミートローフとマッシュポテト', 'Meatloaf special, extra gravy!', '料理人は冷蔵庫の黒い煙の中を長いこと探って、大きな肉の塊を取り出した。'],
  ['クラブサンドイッチ', 'Club sandwich, hold the pickles!', '料理人は煙の頭の中から、パンと野菜を次々と取り出した。'],
];
const L61_TASTE = [
  '……おいしい。今まで食べた何よりも。',
  '一口食べただけで、胸の奥があたたかくなった。',
  'こんなにおいしいものがあるなんて。ここに住みたくなってくる。',
];

function enterLevel61(how) {
  level61 = buildLevel61(levelSeed()); level61.seed = lastSeed;
  world = level61; scene = 'level61';
  fxFilter = ''; moveMul = 1;
  setLevelName('LEVEL 6.1');
  saveProgress('level61');
  const w = level61, L = l61 = { musicT: 1, beat: 0, song: (Math.random() * L61_SONGS.length) | 0, voiceT: 2, clinkT: 3, smokeT: 0, msg: {}, warned: 0, angry: 0, dead: false, busy: false,
    orders: 0, cooking: null, talkI: (Math.random() * L61_TALK.length) | 0 };
  placePlayer(how === 'back' ? w.spawnBack : how === 'l206' ? w.spawnCellar : w.spawn);
  lightLevel = 1; animFn = null;
  if (humGain) humGain.gain.setTargetAtTime(0, actx.currentTime, .4);
  state = 'transition';
  doGlitch(how === 'fall' ? .6 : .25);
  fadeTo(0, 2.2);
  setTimeout(() => { if (scene === 'level61' && l61 === L && state === 'transition' && !L.busy) state = 'game'; }, 1000);
  const msg = how === 'rewind' ? '……テープはここから続いている。明るい店の中。同じレコードが、まだ鳴っている。'
    : how === 'back' ? '裏口を抜けると、狭い廊下だった。奥から、音楽と、揚げ物の匂いがする。……さっきのスナックとは、別の店だ。'
    : how === 'l206' ? '階段を上がりきると、酒瓶と木箱の並ぶ物置だった。壁の向こうから、古い音楽が聞こえてくる。'
    : how === 'fall' ? '……床が無かった。落ちて、尻もちをついたのは、磨かれた床の上だった。音楽と、話し声。……明るい店の中だ。'
    : '扉の先は、古めかしい店の中だった。音楽と、話し声。揚げ物とコーヒーの匂いがする。';
  setTimeout(() => { if (scene === 'level61' && l61 === L) toast(msg, 6.5); }, 1800);
}
const l61Say = (id, text, sec = 5) => { if (l61.msg[id]) return; l61.msg[id] = true; toast(text, sec); };
const l61Hall = () => cam.x < 17;                         // 客のいる広間

function l61Step() { const t = level61.floorVar[(cam.y | 0) * level61.MW + (cam.x | 0)]; noiseHit(.06, 'bandpass', t === 1 ? 1500 : 760 + Math.random() * 160, 1.6, .13); noiseHit(.11, 'lowpass', t === 1 ? 190 : 240, 1, .26); }

// ---------- 店の音 ----------
// 音のする方へのパンと、壁越しのこもり具合（広間なら、はっきり聞こえる）
function l61Out(x, y) {
  const a = Math.atan2(y - cam.y, x - cam.x) - cam.a, d = Math.hypot(x - cam.x, y - cam.y);
  return behindWall(0, l61Hall() ? 5000 : 900, d < .6 ? 0 : a);
}
// ジュークボックスの曲：和音の進み方・調・1 つの和音の長さ
const L61_SONGS = [
  { name: 'MIDNIGHT PIE', key: 48, len: 2.4, prog: [[0, 4, 7, 11], [5, 9, 12, 16], [2, 5, 9, 12], [7, 11, 14, 17]] },
  { name: 'SLOW TRAIN HOME', key: 45, len: 3, prog: [[0, 3, 7, 10], [5, 8, 12, 15], [0, 3, 7, 10], [7, 11, 14, 17]] },
  { name: 'CHERRY LIPS', key: 50, len: 1.8, prog: [[0, 4, 7, 9], [9, 12, 16, 19], [2, 5, 9, 12], [7, 11, 14, 17]] },
  { name: 'NO ONE AT THE DOOR', key: 46, len: 2.7, prog: [[0, 4, 7, 11], [4, 7, 11, 14], [9, 12, 16, 19], [5, 9, 12, 16]] },
];
function l61Chord() {
  if (!actx) return;
  const S = L61_SONGS[l61.song], out = l61Out(3.3, 8.7), t = actx.currentTime, vol = l61Hall() ? .05 : .03, ch = S.prog[l61.beat++ % 4], hz = m => 440 * 2 ** ((S.key + m - 69) / 12);
  const note = (type, f, v, at, len) => { const o = actx.createOscillator(), g = actx.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t + at); g.gain.linearRampToValueAtTime(v, t + at + .02); g.gain.exponentialRampToValueAtTime(.0005, t + at + len); o.connect(g); g.connect(out); o.start(t + at); o.stop(t + at + len + .1); };
  for (const iv of ch) note('triangle', hz(12 + iv), vol, 0, S.len * .92);
  note('sine', hz(ch[0] - 12), vol * 1.6, 0, .9); note('sine', hz(ch[2] - 12), vol * 1.3, S.len / 2, .8);          // ウッドベース
  if (Math.random() < .7) for (let k = 0; k < 3; k++) if (Math.random() < .75) note('triangle', hz(24 + pick(ch)), vol * .8, S.len * (.25 + k * .22), .6);   // 上の旋律
}
// グラスの触れ合う音
function l61Clink() {
  if (!actx) return;
  const out = l61Out(4 + Math.random() * 10, 6 + Math.random() * 5), t = actx.currentTime;
  for (const f of [2600 + Math.random() * 800, 3900 + Math.random() * 900]) { const o = actx.createOscillator(), g = actx.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(l61Hall() ? .035 : .015, t); g.gain.exponentialRampToValueAtTime(.0003, t + .5); o.connect(g); g.connect(out); o.start(t); o.stop(t + .55); }
}
// ジュウジュウ焼ける音
function l61Sizzle(len = 3) {
  if (!actx) return;
  const t = actx.currentTime, s = actx.createBufferSource(); s.buffer = noiseBuf;
  const f = actx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 3000;
  const g = actx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.05, t + .3); g.gain.linearRampToValueAtTime(.04, t + len - .4); g.gain.linearRampToValueAtTime(0, t + len);
  s.connect(f); f.connect(g); g.connect(bus); s.start(t, Math.random(), len + .1);
}

function updateLevel61(dt) {
  if (!l61 || state !== 'game') return;
  const L = l61, w = level61, hall = l61Hall();
  // 煙の頭がゆらめく・黒い炎が揺れる
  L.smokeT += dt;
  if (L.smokeT > .14) {
    L.smokeT = 0;
    for (const s of w.sprites) {
      if (s.smoke) s.tex = l61Smoke[((performance.now() / 140 + s.ph * 3) | 0) % 3];
      else if (s.flame) s.tex = l61BlackFlame[((performance.now() / 180) | 0) % 2];
    }
  }
  if (!L.angry) {
    L.musicT -= dt; if (L.musicT < 0) { L.musicT = L61_SONGS[L.song].len; l61Chord(); }
    L.voiceT -= dt; if (L.voiceT < 0) { L.voiceT = .8 + Math.random() * 1.6; l5Voice(Math.random() * 1.6 - .8, hall ? .05 : .02, .6 + Math.random() * 1.4, Math.random() < .5); }
    L.clinkT -= dt; if (L.clinkT < 0) { L.clinkT = 1 + Math.random() * 3; l61Clink(); }
    // ---- 気づき ----
    if (hall && cam.y < 10.4) l61Say('in', `「${w.bar.name}」——中は暖かく、明るい。客たちの頭は、どれも黒い煙だった。……誰も、こちらを気にしていない。`, 6);
    if (cam.x > 18 && cam.y < 6) l61Say('cellar', '酒瓶と木箱の物置だ。……奥のアーチの下から、桃色と水色の光が漏れている。', 5);
    if (hall && L.msg.in && cam.y < 7.6) l61Say('temp', '壁の温度計は 22℃、湿度計は 60% を指している。', 4);
  }
  // 歩き回っていると、まれに、店の匂いが変わる（→ Level 6.1η）
  if (!L.angry && !L.cooking && !L.busy) { const m = Math.hypot(cam.x - (L.px0 ?? cam.x), cam.y - (L.py0 ?? cam.y)); L.px0 = cam.x; L.py0 = cam.y; if (m < 1 && (L.roam = (L.roam || 0) + m) > 45) { L.roam -= 8; if (Math.random() < .08) { toast('……カウンターが、さっきより長い。煙の匂いが、揚げものの匂いに変わっている。', 4.5); l61Go(2.2, '#fff', () => enterLevel61n('l61')); return; } } }
  // 料理ができあがる
  if (L.cooking) { L.cooking.t -= dt; if (L.cooking.t <= 0) l61Serve(); }
}

// ---------- 店の人と話す・注文する ----------
SPRITE_LABEL.l61talk = '[E] 話しかける';
SPRITE_USE.l61talk = () => {
  if (l61.angry) return;
  const [en, ja] = L61_TALK[l61.talkI++ % L61_TALK.length];
  l5Voice(0, .06, 1.2, Math.random() < .5);
  toast(`「${en}」<br><span style="opacity:.7">（${ja}）</span>`, 5.5);
};
SPRITE_LABEL.l61staff = () => l61 && l61.cooking ? '[E] バーテンダー（料理を待っている）' : '[E] 注文する';
SPRITE_USE.l61staff = () => {
  if (l61.angry) return;
  if (l61.cooking) { toast('「Hang tight, it\'s on the grill.」<br><span style="opacity:.7">（もう少し待ってな、焼いてるところだ）</span>', 4); return; }
  l5Voice(0, .06, 1, true);
  const pages = L61_MENU.map(([name, en], i) => `<h3>MENU（${i + 1} / ${L61_MENU.length}）</h3><p style="font-size:1.4em">${name}</p><p>「What'll it be?」<br>（何にする？）</p><p style="opacity:.7">お代はいらないらしい。<br>このページで閉じると注文する（← → で選ぶ）</p>`);
  pages.push('<h3>やめておく</h3><p>「No? Suit yourself.」<br>（いらない？ お好きに）</p><p style="opacity:.7">このページで閉じると、何も頼まない</p>');
  openReader(pages, 0);
  readerOnClose = p => { if (p < L61_MENU.length) l61Order(p); };
};
function l61Order(i) {
  const [name, en, how] = L61_MENU[i];
  l61.orders++;
  toast(`「${en}」<br>バーテンダーが奥へ声をかけた。`, 4);
  setTimeout(() => { if (scene === 'level61') { toast(how, 6); l61Sizzle(5); } }, 3500);
  setTimeout(() => { if (scene === 'level61') { toast('切れ端と包み紙は、黒い炎の燃えるゴミ箱に放り込まれた。炎は音もなく、それを呑み込んだ。', 5); noiseHit(.6, 'lowpass', 200, 1, .2, .05); } }, 9500);
  l61.cooking = { t: 14, name };
}
// 料理を出す：プレイヤーのいちばん近いカウンターの上に、皿を置く
function l61Serve() {
  const c = l61.cooking; l61.cooking = null;
  const b = level61.bar;
  const x = Math.max(b.x0 + .4, Math.min(b.x0 + 6, cam.x)), y = b.counterY + .28;
  const boxes = [
    { x0: x - .17, y0: y - .14, x1: x + .17, y1: y + .14, z0: .39, z1: .405, tex: l61PlateTex, ts: 128 },
    { x0: x - .09, y0: y - .07, x1: x + .09, y1: y + .07, z0: .405, z1: .44, col: [170, 110, 60] },
    { x0: x + .2, y0: y - .04, x1: x + .27, y1: y + .03, z0: .39, z1: .44, col: [236, 232, 222] },
  ];
  level61.boxes.push(...boxes);
  const sp = { x, y: y + .1, w: .3, h: .3, tex: l61Smoke[0], hidden: true, r: 0, use: 'l61food', boxes, name: c.name };
  level61.sprites.push(sp);
  blip(900, .06, 'sine', .04); setTimeout(() => blip(1200, .06, 'sine', .04), 90);
  toast(`「Order up!」——${c.name}が、カウンターに置かれた。湯気が立っている。`, 5);
}
SPRITE_LABEL.l61food = s => `[E] ${s.name}を食べる`;
SPRITE_USE.l61food = s => {
  const w = level61;
  w.sprites = w.sprites.filter(o => o !== s);
  w.boxes = w.boxes.filter(o => !s.boxes.includes(o) || o === s.boxes[0]);   // 空の皿は残る
  vlight.battery = Math.min(1, vlight.battery + .25);
  noiseHit(.3, 'bandpass', 600, 1, .08, .02);
  toast(pick(L61_TASTE) + '<br><span style="opacity:.7">（少し元気が出た。手が止まらなかった）</span>', 5);
};
SPRITE_LABEL.l61cook = '[E] 料理人に話しかける';
SPRITE_USE.l61cook = () => {
  if (l61.angry) return;
  l5Voice(0, .06, 1, true);
  toast('「Kitchen\'s my business, friend. Order at the bar.」<br><span style="opacity:.7">（厨房はおれの仕事場だ。注文はカウンターで）</span>', 5);
};
SPRITE_LABEL.l61fridge = '[E] 冷蔵庫を開ける';
SPRITE_USE.l61fridge = () => l61Steal('冷蔵庫の扉を開けると、中は黒い煙で満ちていた。底が見えない。手を入れかけた瞬間——');
SPRITE_LABEL.l61trash = '[E] ゴミ箱をのぞく';
SPRITE_USE.l61trash = () => toast('ゴミ箱の中で、黒い炎が燃えている。熱くない。何かを燃やしているのに、煙も匂いも無い。', 5);

// 酒瓶の棚：取ろうとすると怒られる
CELL_USE[T_L61SHELF] = {
  label: () => scene === 'level61' ? '[E] 酒瓶を取る' : '',
  use: () => l61Steal('棚の酒瓶に手を伸ばした。——'),
};
function l61Steal(what) {
  if (l61.angry) return;
  l61.warned++;
  addSin('steal');              // Level 53η で責められる
  if (l61.warned === 1) {
    staticBurst(.2, .15);
    heartbeat && heartbeat(.6);
    toast(`${what}<br>店じゅうの客が、一斉に話すのをやめた。黒い煙の頭が、全部こちらを向いている。<br>「<b>Don't.</b>」（やめておけ）`, 7);
    return;
  }
  l61Attack();
}
// 店の物に手を出した：襲われる
function l61Attack() {
  if (l61.dead) return;
  l61.angry = 1;
  toast('音楽が止まった。椅子が倒れる音。煙の頭の人たちが、こちらに向かってくる——', 3);
  staticBurst(.5, .4); doGlitch(.8);
  for (let k = 0; k < 6; k++) setTimeout(() => { thump(Math.random() * 2 - 1); noiseHit(.2, 'lowpass', 300, 1, .5, .005); }, 600 + k * 260);
  setTimeout(() => l61Dead(), 2400);
}
function l61Dead() {
  if (l61.dead) return;
  l61.dead = true;
  state = 'transition'; setPrompt('');
  doGlitch(1.2); staticBurst(1.2, .5);
  fadeTo(1, .4);
  setTimeout(() => {
    unlockMouse();
    showMsg('<div>SIGNAL LOST</div><div class="jp">無数の手に押さえつけられた。<br>黒い煙が、顔の上に覆いかぶさってきた。</div><div class="k">PRESS ENTER</div>',
      () => MP.active ? enterLevel61('rewind') : backToTitle());
  }, 1600);
}

// ---------- 店の中の物 ----------
SPRITE_LABEL.l61juke = '[E] ジュークボックスの曲を変える';
SPRITE_USE.l61juke = () => { if (l61.angry) return; const L = l61; L.song = (L.song + 1) % L61_SONGS.length; L.beat = 0; L.musicT = 1.1; blip(700, .05, 'square', .03); setTimeout(() => noiseHit(.5, 'bandpass', 2400, 1, .04), 300); toast(`♪ 「${L61_SONGS[L.song].name}」`, 4); };
SPRITE_LABEL.l61pie = '[E] パイの皿を見る';
SPRITE_USE.l61pie = () => toast('チェリーパイと、カスタードパイ。焼きたてで、まだ湯気が立っている。……食べるなら、注文したほうがよさそうだ。', 5);
SPRITE_LABEL.l61pool = '[E] 玉を突く';
SPRITE_USE.l61pool = () => {
  if (l61.angry) return; const B = level61.bar.balls, move = b => { const x = 12.8 + Math.random() * 1.5, y = 8.45 + Math.random() * .6; b.x0 = x - .024; b.x1 = x + .024; b.y0 = y - .024; b.y1 = y + .024; };
  blip(1700, .03, 'square', .05); for (let k = 0; k < 4; k++) setTimeout(() => { if (scene !== 'level61') return; blip(1500 + Math.random() * 500, .025, 'square', .03); move(B[(Math.random() * B.length) | 0]); }, 160 + k * 170);
  const inn = Math.random() < .3; if (inn) setTimeout(() => thump(.3), 900); toast(inn ? 'ことん、と 1 つ落ちた。奥の席から、小さな拍手が聞こえた。' : pick(['玉が散らばった。……どれも、穴の手前で止まった。', 'かん、といい音がした。近くの客が、帽子のつばを少し上げた。']), 4);
};
SPRITE_LABEL.l61clock = '[E] 柱時計を見る';
SPRITE_USE.l61clock = () => toast('針は 9 時 5 分前。……さっきから、振り子だけが動いている。', 4);
SPRITE_LABEL.l61cans = '[E] 棚の缶詰を見る';
SPRITE_USE.l61cans = () => toast('トマト、桃、コーンビーフ。どの缶にも、製造年の所に「1956」とだけ書いてある。……店の物だ。触らないでおこう。', 5);
SPRITE_LABEL.l61mirror = '[E] 洗面台の鏡を見る';
SPRITE_USE.l61mirror = () => { noiseHit(1.2, 'bandpass', 1500, .8, .07, .1); toast('顔を洗って、鏡を見た。……大丈夫。まだ、自分の顔がある。', 5); };

// ---------- 出口 ----------
function l61Go(sec, col, f) { const L = l61; if (L.busy || L.angry) return; L.busy = true; state = 'transition'; setPrompt(''); noiseHit(.12, 'bandpass', 1800, 4, .15, .005); fadeTo(1, sec, col); setTimeout(() => { if (scene === 'level61' && l61 === L) { moveMul = 1; f(); } }, sec * 1000 + 500); }
// 表の扉と裏口（STAFF ONLY）：Level 11
CELL_USE[T_L61FRONT] = { label: () => '[E] 店の外へ出る', use: () => { toast('ドアの鈴が鳴った。……外は、まぶしい昼だ。「Come back soon!」という声がした。', 3); blip(2300, .3, 'sine', .03); l61Go(1.3, '#fff', () => enterLevel11('front')); } };
CELL_USE[T_L61BACK] = { label: () => '[E] 裏口（STAFF ONLY）を開ける', use: () => { toast('裏口を開けると、まぶしい昼の光が差し込んできた。', 3); l61Go(1.3, '#fff', () => enterLevel11('back')); } };
// 物置の下り階段：Level -206
CELL_USE[T_L61SEWER] = { label: () => '[E] 「-206」の階段を下りる', use: () => { toast('階段を下りるほど、明るくなっていく。水の流れる音。……壁に映る色が、ゆっくり変わっている。', 4); l61Go(1.8, '#000', () => enterLevel206('l61')); } };
