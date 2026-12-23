// ---------- Level 4（The Abandoned Office） ----------
// ・異様に強い白い光が差し込む、がらんとしたオフィス。部屋どうしはドアで非ユークリッド的につながっている
// ・構造は安定していて、異常な生き物もいない。住むのに向いている階層（Level 3 の非常口から来る）
// ・ウォータークーラーで水が飲め、自動販売機でアーモンドウォーターや電池が買え、トイレ・更衣室もある
// ・壁の上の Wi-Fi ルーターは電源なしで動き、The Frontrooms のインターネットにつながる（パスワードはたいてい password）
// ・壁際の机のそばのコンセントで、カメラのライトの電池を充電できる
// ・窓の外を、人魚のような黒い影が泳いでいくことがある
// ・どこかの部屋のエレベーターに乗ると Level 5 へ
// ・着いた部屋にある、扉の開いたエレベーターに歩いて乗ると Level 110η へ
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
  lightLevel = 1;
  if (humGain) humGain.gain.setTargetAtTime(.012, actx.currentTime, .5);     // ほとんど音がしない
  vlight.on = false;
  doGlitch(.4);
  state = 'transition';
  fadeTo(0, 2.4);
  setTimeout(() => { if (state === 'transition') state = 'game'; }, 1000);
  const msg = how === 'rewind' ? '……テープはここから続いている。'
    : how === 'l4n' ? 'はしごを降りると、白い光が差し込むがらんとしたオフィスだった。……見上げても、穴は無い。'
    : how === 'elev110' ? 'エレベーターを降りると、白い光が差し込むがらんとしたオフィスだった。'
    : how === 'pool' ? '長い廊下の先は、白い光が差し込むがらんとしたオフィスだった。……靴から、水がしみ出している。'
    : how === 'train' ? 'ホームの階段を上がると、白い光が差し込むがらんとしたオフィスだった。……振り返ると、階段は無い。'
    : how === 'door' ? '扉の先は、白い光が差し込むがらんとしたオフィスだった。'
    : '非常口の先は、白い光が差し込むがらんとしたオフィスだった。……静かだ。暑さもない。';
  setTimeout(() => toast(msg, 5.5), 2300);
}

function updateLevel4(dt) {
  if (!l4) return;
  const w = level4;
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
      w.cellTex.set(l4.shadowOn, l4WinShadowTex);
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
  label: () => '[E] ドアを開ける',
  use: c => {
    const d = level4.doors.get(c.i);
    if (!d) return;
    const to = d.to;
    state = 'transition'; setPrompt('');
    noiseHit(.12, 'bandpass', 1800, 4, .15, .005);
    setTimeout(() => noiseHit(.5, 'bandpass', 420, 2, .2, .05), 120);
    fadeTo(1, .35);
    setTimeout(() => {
      placePlayer({ x: to.x + .5 + to.nx * .9, y: to.y + .5 + to.ny * .9, a: Math.atan2(to.ny, to.nx) });
      fadeTo(0, .5);
      noiseHit(.3, 'bandpass', 300, 2, .15, .01);              // 背中でドアが閉まる
      state = 'game';
      const r = level4.rooms[level4.doors.get(to.i).room];
      if (r.label === 'WC' && !r.seen) toast('トイレだ。個室が並んでいる。水はちゃんと流れるらしい。', 4);
      if (r.label === '更衣室' && !r.seen) toast('更衣室。ロッカーが並んでいる。', 3.5);
      if (!l4.doorHint) { l4.doorHint = true; toast('……さっきの部屋の隣に出るはずが、まるで違う場所の部屋だった。', 5); }
      r.seen = true;
    }, 450);
  },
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
    state = 'transition'; setPrompt('');
    blip(1320, .3, 'sine', .06);
    setTimeout(() => noiseHit(.9, 'bandpass', 300, 2, .3, .1), 300);
    fadeTo(1, .8);
    setTimeout(() => { noiseHit(2.5, 'lowpass', 90, 1, .3, .5); toast('エレベーターは、ゆっくりと動き出した。……上か下かも分からない。', 3); }, 900);
    setTimeout(() => Math.random() < .3 ? enterLevel6('elevator') : enterLevel5('elevator'), 3600);
  },
};
SPRITE_LABEL.cooler = '[E] 水を飲む';
SPRITE_USE.cooler = () => {
  l4.drank++;
  gulp();
  toast(l4.drank === 1 ? 'ウォータークーラーの水を飲んだ。冷たくて、普通の水の味がする。' : '水を飲んだ。いくら飲んでもボトルは減らない。', 4);
};
SPRITE_LABEL.desk = '[E] 机の上を調べる';
SPRITE_USE.desk = () => toast(pick(['手回し計算機。レバーを回すと、ガチャガチャと桁が送られる。', 'トランシーバー。ザーッという音の奥で、誰かが番号を読み上げている。', '電圧計の針は、何にもつないでいないのに 100 を指している。', '充電コードが何本も。どれも壁のコンセントにつながっている。']), 4.5);
