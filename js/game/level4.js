// ---------- Level 4（The Abandoned Office） ----------
// ・異様に強い白い光が差し込む、人のいないオフィス。部屋どうしはドアで非ユークリッド的につながっている
// ・部屋は受付・執務室・会議室・休憩室・資料室・更衣室・トイレ・エレベーターホール。扉の札に行き先が出て、緑の札をたどるとエレベーターに着く
// ・構造は安定していて、異常な生き物もいない。住むのに向いている階層（Level 3 の非常口から来る）
// ・ウォータークーラーで水が飲め、自動販売機でアーモンドウォーターや電池が買え、トイレ・更衣室もある
// ・Wi-Fi ルーターは電源なしで動き、The Frontrooms のインターネットにつながる（パスワードはたいてい password）
// ・充電の机のコンセントで、カメラのライトの電池を充電できる
// ・窓の外を、人魚のような黒い影が泳いでいくことがある
// ・エレベーターホールのエレベーターに乗ると Level 5 へ
// ・受付にある、扉の開いたエレベーターに歩いて乗ると Level 110η へ
let level4 = null;
let l4 = null;

function enterLevel4(how) {
  level4 = buildLevel4(levelSeed()); level4.seed = lastSeed;
  world = level4; scene = 'level4';
  fxFilter = '';
  setLevelName('LEVEL 4');
  saveProgress('level4');
  l4 = { shadowT: 25 + Math.random() * 30, shadowOn: null, shadowSeen: false, buzzT: 4, wifi: false, drank: 0, bought: 0, charged: false };
  placePlayer(how === 'elev110' && level4.elev110 ? l4Elev110Spot(level4) : level4.spawn);
  l2Build(level4, 60);                           // 着いた場所のまわりは、先に組み立てておく
  lightLevel = 1;
  if (humGain) humGain.gain.setTargetAtTime(.012, actx.currentTime, .5);     // ほとんど音がしない
  vlight.on = false;
  doGlitch(.4);
  state = 'transition';
  fadeTo(0, 2.4);
  setTimeout(() => { if (state === 'transition') state = 'game'; }, 1000);
  const msg = how === 'rewind' ? '……テープはここから続いている。'
    : how === 'l4n' ? 'はしごを降りると、白い光が差し込む人のいないオフィスだった。……見上げても、穴は無い。'
    : how === 'elev110' ? 'エレベーターを降りると、白い光が差し込む人のいないオフィスだった。'
    : how === 'l71' ? '扉の先は、白い光が差し込む人のいないオフィスだった。……色が、戻っている。扉は、もう無い。'
    : how === 'pool' ? '長い廊下の先は、白い光が差し込む人のいないオフィスだった。……靴から、水がしみ出している。'
    : how === 'train' ? 'ホームの階段を上がると、白い光が差し込む人のいないオフィスだった。……振り返ると、階段は無い。'
    : how === 'door' ? '扉の先は、白い光が差し込む人のいないオフィスだった。'
    : '非常口の先は、白い光が差し込む人のいないオフィスだった。……静かだ。暑さもない。';
  setTimeout(() => toast(msg, 5.5), 2300);
}

function updateLevel4(dt) {
  if (!l4) return;
  const w = level4;
  l2Build(w, 2);                                 // 近づいた所の家具を組み立てる（level2pipes.js）
  // 窓の外を横切る影
  l4.shadowT -= dt;
  if (l4.shadowOn) {
    if (l4.shadowT < 0) { w.cellTex.delete(l4.shadowOn); l4.shadowOn = null; l4.shadowT = 35 + Math.random() * 50; }
  } else if (l4.shadowT < 0) {
    const cand = w.windows.filter(i => {
      const x = i % w.MW + .5, y = ((i / w.MW) | 0) + .5;
      return Math.hypot(x - cam.x, y - cam.y) < 10 && inView(x, y, 10, .6);
    });
    if (cand.length) {
      l4.shadowOn = cand[(Math.random() * cand.length) | 0];
      w.cellTex.set(l4.shadowOn, l4Tex().winSh);
      l4.shadowT = 1.4;
      noiseHit(1.6, 'lowpass', 160, 1, .08, .4);             // 水の中のような、こもった音
      if (!l4.shadowSeen) { l4.shadowSeen = true; setTimeout(() => toast('……窓の外を、何かが横切った。泳ぐ人魚のような、黒い影だった。', 5.5), 900); }
    } else l4.shadowT = 3;
  }
  // 蛍光灯は空なのに、ときどきどこかで安定器が唸る
  l4.buzzT -= dt;
  if (l4.buzzT < 0) { blip(120, .5, 'sawtooth', .012); l4.buzzT = 8 + Math.random() * 12; }

  if (state !== 'game') return;
  // 扉の開いたエレベーター（Level 110η）
  if (w.elev110 && !l4.sawElev) {
    const [ex, ey] = w.elev110.at(0, 0);
    if (Math.hypot(ex - cam.x, ey - cam.y) < 4 && inView(ex, ey, 4, .7)) { l4.sawElev = true; toast('エレベーターの扉が、開いたままになっている。……中の明かりが点いている。', 5); }
  }
  l4Elev110Update(dt);
  if (scene !== 'level4') return;
  setPrompt(useLabel());
}

// ---------- ドア：別の場所にある部屋のドアから出てくる ----------
CELL_USE[T_L4DOOR] = {
  label: c => { const d = level4.doors.get(c.i); return d ? `[E] ${level4.rooms[d.dest].name}への扉を開ける` : ''; },
  use: c => {
    const d = level4.doors.get(c.i);
    if (!d) return;
    const to = d.to;
    d.open = performance.now();
    state = 'transition'; setPrompt('');
    noiseHit(.12, 'bandpass', 1800, 4, .15, .005);
    setTimeout(() => noiseHit(.5, 'bandpass', 420, 2, .2, .05), 120);
    fadeTo(1, .5);
    setTimeout(() => {
      d.open = 0;
      placePlayer({ x: to.x + .5 + to.nx * 1.15, y: to.y + .5 + to.ny * 1.15, a: Math.atan2(to.ny, to.nx) });
      l2Build(level4, 60);
      fadeTo(0, .5);
      noiseHit(.3, 'bandpass', 300, 2, .15, .01);              // 背中でドアが閉まる
      state = 'game';
      const r = level4.rooms[level4.doors.get(to.i).room];
      if (!l4.doorHint) { l4.doorHint = true; toast('……さっきの部屋の隣に出るはずが、まるで違う場所の部屋だった。', 5); }
      else if (!r.seen && L4_SEEN[r.kind]) toast(L4_SEEN[r.kind], 4);
      r.seen = true;
    }, 560);
  },
};
// はじめて入った部屋のひとこと
const L4_SEEN = {
  work1: '机が島になって並んでいる。どの席も、昼休みに立ったきりのようだ。', work2: '仕切りの付いた席が並んでいる。中には、誰もいない。', meet: '会議室だ。ホワイトボードに、何か書き残してある。',
  rest: '休憩室。流しも電子レンジも、まだ新しい。', store: '資料室。棚いっぱいに、背表紙の白いファイルが並んでいる。', locker: '更衣室。ロッカーが並んでいる。', wc: 'トイレだ。個室が並んでいる。水はちゃんと流れるらしい。', elev: 'エレベーターホールだ。扉の上に「4」と点いている。',
};
CELL_USE[T_L4BACK] = {
  label: () => '[E] 非常口を開ける',
  use: () => { noiseHit(.15, 'bandpass', 500, 4, .3); toast('こちら側には取っ手がない。もう戻れないらしい。', 3.5); },
};
CELL_USE[T_L4WIN] = {
  label: () => '[E] 窓の外を見る',
  use: () => toast(pick(['真っ白な光しか見えない。目が痛い。', 'ガラスは異様に硬い。叩いてもびくともしない。', '外の光は、昼なのか夜なのか分からないほど白い。']), 3.5),
};
CELL_USE[T_L4VEND] = {
  label: () => '[E] 自動販売機で買う',
  use: () => {
    l4.bought++;
    noiseHit(.08, 'bandpass', 2000, 3, .15); setTimeout(() => noiseHit(.4, 'lowpass', 200, 1, .5, .005), 500);   // ゴトン
    const items = [['アーモンドウォーター', 'ほのかに甘い。体の芯が落ち着く。'], ['エネルギーバー', '味はしないが、腹は満たされる。'], ['単三電池', 'カメラのライトに入れた。']];
    const [name, note] = items[(l4.bought - 1) % items.length];
    if (name === '単三電池') addBattery(.5);
    // 飲み物と食べ物は 1 つ多く落ちてくる：鞄に入れて、Level 110η（エレベーター）に置いておける
    let bag = '';
    if (name !== '単三電池') { if (l4.bought % 3 === 1) l110s.bagW++; else l110s.bagF++; l110Save(); bag = `\nもう 1 つは鞄に入れた。（水 ${l110s.bagW}・食べ物 ${l110s.bagF}）`; }
    toast(`ボタンを押すと、${name}が落ちてきた。お金は要らなかった。${note}${bag}`, 5);
  },
};
CELL_USE[T_L4LOCKER] = {
  label: () => '[E] ロッカーを開ける',
  use: () => { noiseHit(.3, 'bandpass', 900, 3, .25); toast(pick(['新品の作業着が、たたんで入っていた。タグもついたままだ。', '新品のシャツとズボン。サイズはなぜかぴったりだ。', '空っぽだ。ハンガーだけが揺れている。']), 4.5); },
};
CELL_USE[T_L4WC] = {
  label: () => '[E] 個室を使う',
  use: () => {
    state = 'transition'; setPrompt(''); fadeTo(1, .6);
    setTimeout(() => noiseHit(2.2, 'lowpass', 700, 1, .35, .2), 900);     // 水を流す音
    setTimeout(() => { fadeTo(0, .8); state = 'game'; toast('用を足した。水はちゃんと流れた。……どこへ流れていくのかは、考えないことにした。', 5); }, 2600);
  },
};
CELL_USE[T_L4WIFI] = {
  label: () => '[E] Wi-Fi ルーターを調べる',
  use: () => {
    if (!l4.wifi) {
      l4.wifi = true;
      blip(1200, .06, 'square', .05); setTimeout(() => blip(1600, .08, 'square', .05), 120);
      toast(`電源につながっていないのに、ランプが点いている。Wi-Fi「${level4.ssid}」。パスワードは……password で、つながった。`, 6);
    } else toast(pick(['ニュースサイトが開ける。日付は今日のものだ。……こことは別の、「表」の世界の。', '天気予報は晴れ。どこの天気かは書いていない。', '送ったメッセージには、既読がつかない。']), 5);
  },
};
CELL_USE[T_L4OUTLET] = {
  label: () => '[E] コンセントで充電する',
  use: () => {
    addBattery(1);
    blip(880, .08, 'sine', .05);
    toast(vlight.battery >= 1 ? 'カメラをつないだ。電源につながっていないはずなのに、充電の印が点いた。ライトの電池は満タンだ。' : '充電した。', 4.5);
  },
};
CELL_USE[T_L4ELEV] = {
  label: () => '[E] エレベーターに乗る',
  use: () => {
    state = 'transition'; setPrompt(''); level4.elevObj.open = performance.now() + 250;
    blip(1320, .3, 'sine', .06);
    setTimeout(() => noiseHit(.9, 'bandpass', 300, 2, .3, .1), 300);
    setTimeout(() => fadeTo(1, .7), 700);
    setTimeout(() => { noiseHit(2.5, 'lowpass', 90, 1, .3, .5); toast('エレベーターは、ゆっくりと動き出した。……上か下かも分からない。', 3); }, 900);
    setTimeout(() => Math.random() < .3 ? enterLevel6('elevator') : enterLevel5('elevator'), 3600);
  },
};
SPRITE_LABEL.l4cool = '[E] 水を飲む';
SPRITE_USE.l4cool = () => {
  l4.drank++;
  gulp();
  toast(l4.drank === 1 ? 'ウォータークーラーの水を飲んだ。冷たくて、普通の水の味がする。' : '水を飲んだ。いくら飲んでもボトルは減らない。', 4);
};
SPRITE_LABEL.l4desk = '[E] 机の上を調べる';
SPRITE_USE.l4desk = () => { rustle(); toast(pick(['画面には「接続中……」とだけ出ている。何につながろうとしているのかは、書いていない。', '日付のない付箋。「窓は開けないこと」。', 'マグカップの底に、コーヒーの輪。まだ、ほんのり温かい。', '書類の宛名の欄だけが、どれも空白だ。']), 4.5); };
SPRITE_LABEL.l4dir = '[E] 案内板を読む';
SPRITE_USE.l4dir = () => toast(`エレベーターへの道：${l4Route(level4.rooms).join(' → ')}。\n扉の上の、緑の札をたどればいい。`, 7);
SPRITE_LABEL.l4bell = '[E] 受付のベルを鳴らす';
SPRITE_USE.l4bell = () => { blip(2100, .9, 'sine', .07); toast(pick(['チーン、と澄んだ音がした。……誰も来ない。', 'ベルの音が、思ったより長く残った。', '内線電話の表示が、一瞬だけ点いた。「ただいま席を外しております」。']), 4); };
SPRITE_LABEL.l4copy = '[E] コピー機を動かす';
SPRITE_USE.l4copy = () => { noiseHit(1.3, 'bandpass', 520, 3, .12, .2); setTimeout(() => toast(pick(['何も置いていないのに、紙が出てきた。真っ白だ。', '出てきた紙には、この部屋を上から見た図が写っていた。', '紙には、窓の外の白い光だけが、くっきり写っている。']), 4.5), 1200); };
SPRITE_LABEL.l4board = '[E] ホワイトボードを読む';
SPRITE_USE.l4board = () => toast('「本日の議題　1. 窓の外について　2. 部屋が増えた件　3. 誰が書いたか」。……2 番に、赤い丸が付いている。', 6);
SPRITE_LABEL.l4sink = '[E] 手を洗う';
SPRITE_USE.l4sink = () => { noiseHit(1.2, 'bandpass', 2600, 1, .12, .1); toast(pick(['水は冷たくて、澄んでいる。', '鏡の中の自分は、カメラを構えたままだ。']), 3.5); };
