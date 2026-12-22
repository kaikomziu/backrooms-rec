// ---------- Level 11.111η（活字欠乏恐怖症） ----------
// ・四畳ほどの書斎。三面の本棚に本が敷き詰められている。どの国の言葉の本も、母国語のように読める
// ・カメラは使えるが、映像も音も、ひどく質が落ちる（実際は本が読めるくらいに明るい）
// ・危険はほとんど無い（危険度 2/5）。ただ、しばらくいると、異様に本が読みたくなる
//   A 面（小説・要旨集）と B 面（絵本・説話）は読んでも平気。C 面（羊皮紙のカバーの本）を開いて題名を見ると、精神が汚染される
//   汚染が進むと本から離れられなくなり、扉を開けて出ていこうとしても手が止まる
// ・出口：入口の扉 → 元いた階層 / 壁を壊す → Level 901η（未作成）
let level111 = null, l111 = null;

// A 面：近代〜最近の小説と、さまざまな研究の要旨集（どれも、ここにしかない本）
const L111_A = [
  { lang: 'ドイツ語', h: '冬の停車場', p: '終列車が出たあとの待合室で、彼は誰も来ないとわかっている人を待っていた。ストーブの火が小さくなるたびに、駅員が無言で薪を足していく。<br>「あの人は、来ませんよ」<br>駅員がそう言ったのは、三本目の薪のときだった。' },
  { lang: 'フランス語', h: '灰色の運河', p: '運河沿いの古本屋には、決まって雨の日にだけ店を開ける老人がいた。<br>晴れた日には何をしているのかと尋ねると、老人は「本を乾かしている」と答えた。' },
  { lang: 'ロシア語', h: '研究要旨集 第14巻 ── 長期の閉鎖空間における時間感覚の変化について', p: '【要旨】窓のない部屋に滞在した被験者 12 名のうち、9 名が三日目以降、実際より「時間が長く経った」と申告した。とくに読書中の被験者では、ページをめくる回数が時間の目安として用いられる傾向が見られた。' },
  { lang: 'スペイン語', h: '七番目の部屋', p: 'その家には六つの部屋しか無いはずだった。けれど祖母は毎晩、七番目の部屋の掃除をしてから眠った。<br>私がその部屋を見つけたのは、祖母が亡くなった次の春のことだ。' },
  { lang: '英語', h: '研究要旨集 第3巻 ── 黄色い壁紙と蛍光灯の唸りが人に与える不安について', p: '【要旨】単調な色の壁紙と、一定の周波数の唸りが続く環境では、被験者の多くが「同じ場所を歩き続けている」感覚を報告した。実際の移動距離との相関は弱かった。' },
  { lang: 'イタリア語', h: '鳩時計の修理屋', p: '鳩が鳴かなくなった時計ばかりが、あの店には集まってくる。修理屋は時計を直すとき、必ず鳩に話しかける。<br>「今度は、ちゃんと時間を教えてあげなさい」' },
  { lang: 'ポーランド語', h: '借りたままの本', p: '図書館の返却期限は、四十年前に切れていた。返しに行こうとするたび、その本のつづきが気になって、また一章だけ読んでしまう。' },
];
// B 面：絵本・説話（なぜか、子どものころに家にあった本ばかり見つかる）
const L111_B = [
  { lang: '日本語', h: 'ねずみの ちいさな いえ', p: 'ねずみの いえは とても ちいさい。<br>でも、まどから みえる おほしさまは、だれの いえより たくさん。' },
  { lang: 'チェコ語', h: 'もぐらと あかい ぼうし', p: 'もぐらは あかい ぼうしを ひろいました。<br>「これは だれの ぼうし？」<br>もりの みんなに ききに いきます。' },
  { lang: 'スウェーデン語', h: 'くまの おじいさんの ながい ふゆ', p: 'くまの おじいさんは ふゆのあいだ ねむります。<br>ねむるまえに、まごに ひとつだけ おはなしを してくれました。' },
  { lang: '中国語', h: '（説話）月に住む兎', p: '昔、腹をすかせた旅人に、なにも持たない兎が自分の身を差し出そうとした。旅人は兎の心に打たれ、その姿を月に映したという。' },
  { lang: 'アラビア語', h: '（説話）千の部屋の宮殿', p: 'ある王は千の部屋をもつ宮殿を建てた。九百九十九の部屋には宝を、最後の一部屋には、何も置かなかった。<br>王が死ぬまで通ったのは、その何もない部屋だった。' },
];
// C 面：一般に流通していない本。表紙はすべて羊皮紙のカバーで、開かないと題名がわからない（題名は不確かな情報）
const L111_C = ['原本の「ネクロノミコン」', '欠落のない「レメゲトン」', '「ヴォイニッチ手稿」', '「レヒニッツ写本」', '「ロガエスの書」', '「トートの書」'];

function enterLevel111(how) {
  // 元いた階層を覚えておく（扉から出ると、そこへ戻る）
  const prev = (how === 'book' && world && scene !== 'level111')
    ? { world, scene, label: (typeof LEVEL_LABEL !== 'undefined' && LEVEL_LABEL[scene]) || 'LEVEL 0', pos: { x: cam.x, y: cam.y, a: cam.a + Math.PI } } : null;
  level111 = buildLevel111(levelSeed()); level111.seed = lastSeed;
  world = level111; scene = 'level111';
  setLevelName('LEVEL 11.111η');
  saveProgress('level111');
  l111 = { prev, t: 0, urgeT: 35, urge: 0, taint: 0, readC: 0, doorTries: 0, hits: 0, msgT: 0 };
  placePlayer(level111.spawn);
  lightLevel = 1;
  // 映像も音も、撮ったものはひどく質が落ちる
  fxFilter = 'blur(1.4px) contrast(.72) brightness(.55) saturate(.45) sepia(.2)';
  if (micLPNode) micLPNode.frequency.setTargetAtTime(1500, actx.currentTime, .3);
  if (humGain) humGain.gain.setTargetAtTime(.012, actx.currentTime, .4);   // 豆電球の、かすかな唸り
  state = 'transition';
  doGlitch(.6); staticBurst(.7, .25);
  fadeTo(0, 2.5);
  setTimeout(() => { if (state === 'transition') state = 'game'; }, 1000);
  const msg = how === 'rewind' ? '……テープはここから続いている。画面がひどく粗い。'
    : how === 'book' ? '……気がつくと、小さな書斎に立っていた。三方の壁が、天井まで本で埋まっている。'
    : '……小さな書斎。三方の壁が、天井まで本で埋まっている。';
  setTimeout(() => toast(msg, 6), 2000);
  setTimeout(() => { if (scene === 'level111') toast('画面も音も、ひどく粗い。……肉眼では、本が読めるくらいに明るいのに。', 5); }, 9500);
}

// ページをめくる音（小さく）
function l111Page() { noiseHit(.12, 'highpass', 3000, 1, .05, .004); }

function updateLevel111(dt) {
  if (!l111) return;
  if (state !== 'game') return;
  l111.t += dt;
  // ---- 本が読みたくなる：時間とともに強くなる ----
  l111.urgeT -= dt;
  if (l111.urgeT < 0) {
    l111.urge++;
    l111.urgeT = Math.max(14, 40 - l111.urge * 5) + Math.random() * 10;
    const lines = ['……なぜか、本が読みたい。', '本棚から、目が離せない。どれか一冊、読みたい。', '読みたい。読みたい。どれでもいい、何か読みたい。', '指先が、勝手に本の背をなぞっている。'];
    toast(lines[Math.min(lines.length - 1, l111.urge - 1)], 4);
  }
  // ---- 精神汚染が進むと、映像が赤茶けて揺らぎ、胸の鼓動が聞こえる ----
  const k = Math.min(1, l111.taint / 4);
  fxFilter = `blur(${(1.4 + k * .8).toFixed(2)}px) contrast(${(.72 + k * .1).toFixed(2)}) brightness(${(.55 - k * .08).toFixed(2)}) saturate(${(.45 + k * .5).toFixed(2)}) sepia(${(.2 + k * .5).toFixed(2)}) hue-rotate(${(Math.sin(l111.t * 1.3) * 10 * k).toFixed(1)}deg)`;
  if (k > 0 && Math.random() < dt * k * .6) heartbeat(.2 + k * .3);
  if (l111.taint >= 2) {
    l111.msgT -= dt;
    if (l111.msgT < 0) {
      l111.msgT = 25 + Math.random() * 20;
      const lines = ['ここの本は、ぜんぶ私のものだ。', '外に出たら、もう二度と、この本たちに会えない。', '……誰か来たら、本を守らなきゃ。', 'まだ読んでいない本が、こんなにある。'];
      toast('（' + lines[(Math.random() * lines.length) | 0] + '）', 4);
    }
  }
  setPrompt(useLabel());
}

// 本を開く：棚の種類ごとに、ランダムな一冊
function l111Open(list, side) {
  const b = list[(Math.random() * list.length) | 0];
  l111Page();
  const note = side === 'B' ? '<p class="k">（……子どものころ、家にあった本だ）</p>' : '';
  openReader([`<h3>${b.h}</h3><p class="k">原文：${b.lang}。……なのに、母国語のようにすらすら読める。</p><p>${b.p}</p>${note}`], 0);
}
CELL_USE[T_L111A] = { label: () => '[E] 本を取る（小説・研究の要旨集）', use: () => l111Open(L111_A, 'A') };
CELL_USE[T_L111B] = { label: () => '[E] 本を取る（絵本・説話）', use: () => l111Open(L111_B, 'B') };
// C 面：題名を見ると汚染される。読み進めるほど悪化する
CELL_USE[T_L111C] = {
  label: () => l111 && l111.taint ? '[E] 羊皮紙の本を、また開く' : '[E] 羊皮紙のカバーの本を取る',
  use: () => {
    const title = L111_C[(Math.random() * L111_C.length) | 0];
    const t = l111.taint;
    l111Page();
    const warp = s => t < 2 ? s : s.replace(/。/g, t < 3 ? '。……' : '。……読みたい。');
    const pages = [
      '<h3>（題名の無い本）</h3><p>羊皮紙のような、ざらついたカバーが掛かっている。背にも表紙にも、何も書かれていない。</p><p>題名は、開いてみないとわからない。</p><p class="k">→ ページをめくる</p>',
      `<h3>${title}</h3><p>${warp('表紙をめくると、その題名が目に飛び込んできた。読んではいけない。そう思うのに、目が離せない。')}</p>`,
      `<p>${warp('見たことのない文字なのに、意味だけが頭の中に流れ込んでくる。ページの端が、指に吸いついて離れない。')}</p>`,
      `<p>${warp('この本を、誰にも渡してはいけない。この部屋の本を、ひとつも失ってはいけない。')}</p><p>${t >= 2 ? 'ここに、いればいい。ずっと、ここに。' : ''}</p>`,
    ];
    openReader(pages, 0);
    readerOnClose = page => {
      if (page >= 1) {                 // 題名を見た
        l111.readC++;
        l111.taint += 1 + (page - 1) * .5;
        staticBurst(.4, .12); doGlitch(.3); heartbeat(.5);
        toast(l111.taint < 2 ? '……頭の芯が、じんと痺れている。もっと読みたい。' : l111.taint < 3 ? '本を閉じたくなかった。この部屋の本が、たまらなく愛おしい。' : 'ここの本は、私が守らなければ。', 4.5);
      }
    };
  },
};

// 扉：元いた階層へ戻る。汚染が進んでいると、なかなか出ていけない
CELL_USE[T_L111DOOR] = {
  label: () => '[E] 扉を開けて出る',
  use: () => {
    if (l111.taint >= 2 && l111.doorTries < Math.min(4, Math.floor(l111.taint))) {
      l111.doorTries++;
      heartbeat(.6);
      const lines = ['取っ手に手をかけた。……でも、離してしまった。本を置いていくなんて、できない。', 'どうして出ていく必要がある？ ここには、読む本がいくらでもある。', '手が震えて、取っ手を回せない。', '……あと少しだけ。もう一冊だけ読んでから。'];
      toast(lines[Math.min(lines.length - 1, l111.doorTries - 1)], 4.5);
      return;
    }
    l111Leave();
  },
};
function l111Leave() {
  state = 'transition'; setPrompt('');
  noiseHit(.6, 'bandpass', 400, 2, .2, .05);    // 扉が軋んで開く
  fadeTo(1, 1);
  setTimeout(() => {
    const p = l111 && l111.prev;
    fxFilter = '';
    if (p) {
      world = p.world; scene = p.scene;
      setLevelName(p.label);
      placePlayer(p.pos);
      lightLevel = 1;
      if (humGain && actx) humGain.gain.setTargetAtTime(scene === 'level1005' ? 0 : .07, actx.currentTime, .3);
    } else {
      enterLevel0(true); placePlayer(level0.spawn);
    }
    state = 'game';
    doGlitch(.4);
    fadeTo(0, 1.5);
    setTimeout(() => toast(l111 && l111.taint >= 2 ? '……扉を閉めた。あの本たちのことが、頭から離れない。' : '……扉の向こうは、さっきまでいた場所だった。振り返っても、扉はもう無い。', 5), 1200);
  }, 1100);
}

// 扉の横の壁：何度も叩くと壊れて、Level 901η へ
CELL_USE[T_L111WALL] = {
  label: () => level111 && level111.kind === 'window' ? '[E] カーテンを開けようとする' : '[E] 壁を叩く',
  use: () => {
    if (level111.kind === 'window' && !l111.curtain) {
      l111.curtain = true;
      toast('カーテンを開けた。……窓ガラスは真っ白に曇っていて、外は何も見えない。窓は開かない。この壁なら、叩けば壊せるかもしれない。', 5);
      return;
    }
    if (l111.taint >= 3) { toast('壁を壊したら、本が傷ついてしまう。……できない。', 3.5); return; }
    l111.hits++;
    thump(0); noiseHit(.2, 'lowpass', 300, 1, .3, .01);
    doGlitch(.15);
    if (l111.hits < 6) { toast(['鈍い音がした。', '壁が、わずかにへこんだ。', '漆喰にひびが入った。', 'ひびが広がっていく。', 'もう少しで、壁が抜けそうだ。'][l111.hits - 1], 2.5); return; }
    addSin('wall');             // Level 53η で責められる
    state = 'transition'; setPrompt('');
    staticBurst(1, .4); doGlitch(1);
    fadeTo(1, .5);
    setTimeout(() => {
      unlockMouse();
      showMsg('<div>LEVEL 901η</div><div class="jp">壁が崩れ、その向こうへ、体ごと放り出された。<br>この先（Level 901η）は……まだ作られていません。</div><div class="k">PRESS ENTER</div>', () => {
        l111.hits = 0;
        placePlayer(level111.spawn); state = 'game'; fadeTo(0, .9);
        toast('……気がつくと、書斎の扉の前に立っていた。壁は元どおりになっている。', 4);
      });
    }, 900);
  },
};
