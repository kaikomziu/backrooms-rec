// ---------- The Hub ----------
// ・終わりの見えない道路トンネル。オレンジ色の照明が壁に並び、天井にはジェットファンが吊られている
//   ここには何も入ってこられない（停電も怪物も起きない）
// ・茶色い扉には番号があり、開けるとその番号の階層へ行ける（0〜5 以外はまだ作られていない）
// ・黒い扉はこちらからは開かない。Level 1 で手順を踏んだ人は、黒い扉のどれかから出てくる
// ・40 マスごとの避難所には、いくら取っても減らない食料とアーモンドウォーターがある
// トップレベルの名前は hub / HUB で始める（enterHub・updateHub は呼び出し側との約束の名前）
let hub = null;
let hubFlickerT = 20, hubFarDoorT = 40, hubShelterSeen = false;

function enterHub(how) {
  if (!hub || (forcedSeed !== null && hub.seed !== forcedSeed)) { hub = buildHub(levelSeed()); hub.seed = lastSeed; }
  forcedSeed = null;
  world = hub; scene = 'hub';
  fxFilter = '';
  setLevelName('THE HUB');
  saveProgress('hub');                 // タイトルの REWIND からここに戻れる
  animFn = null;
  setPrompt('');
  lightLevel = 1;
  hubFlickerT = 20 + Math.random() * 20;
  hubFarDoorT = 25 + Math.random() * 30;
  hubShelterSeen = false;
  if (humGain && actx) humGain.gain.setTargetAtTime(.03, actx.currentTime, .3);   // ここは静かだ

  // 出てくる黒い扉を選ぶ（中心に近いほど選ばれやすい）
  const ds = hub.blackDoors;
  const wts = ds.map(d => Math.exp(-Math.abs(d.x - hub.x0) / 20));
  let r = Math.random() * wts.reduce((a, b) => a + b, 0), door = ds[0];
  for (let k = 0; k < ds.length; k++) { r -= wts[k]; if (r <= 0) { door = ds[k]; break; } }
  // 扉に背を向けて立つ（北の扉なら y=1 の行、南の扉なら HUB_S - 1 の行）
  const north = door.y === 0, turn = (Math.random() - .5) * .7;
  placePlayer({ x: door.x + .5, y: north ? 1.55 : HUB_S - .55, a: (north ? Math.PI / 2 : -Math.PI / 2) + turn });

  state = 'transition';
  fadeTo(1, .01);
  doGlitch(.35);
  // 背後で重い扉が閉まる
  setTimeout(() => {
    if (!actx) return;
    noiseHit(.9, 'lowpass', 90, 1, .8, .005);
    noiseHit(.25, 'bandpass', 1400, 3, .12, .005);           // 掛け金の音
    setTimeout(() => noiseHit(1.6, 'lowpass', 70, 1, .15, .05), 250);   // トンネルに響く残響
  }, 300);
  setTimeout(() => fadeTo(0, 2.4), 700);
  setTimeout(() => { if (state === 'transition' && scene === 'hub') state = 'game'; }, 1500);
  setTimeout(() => toast(how === 'rewind' ? '……テープはここから続いている。'
    : '背後で、重い扉が閉まった。……オレンジ色の照明が続く、広いトンネルだ。', 5), 2300);
  if (how !== 'rewind') setTimeout(() => { if (scene === 'hub') toast('静かだ。ここには何もいない気がする。', 5); }, 8000);
}

function updateHub(dt) {
  // ごく弱いちらつき（たまに一瞬だけ）
  hubFlickerT -= dt;
  if (hubFlickerT < 0) {
    if (lightLevel < 1) { lightLevel = 1; hubFlickerT = 25 + Math.random() * 40; }
    else { lightLevel = .9; hubFlickerT = .05 + Math.random() * .05; }
  }
  // ずっと遠くで、誰かが扉を閉める音（ほかにもここを通る人がいる）
  hubFarDoorT -= dt;
  if (hubFarDoorT < 0) {
    if (actx) { noiseHit(.6, 'lowpass', 85, 1, .1, .01); setTimeout(() => noiseHit(1.4, 'lowpass', 70, 1, .04, .1), 200); }
    hubFarDoorT = 50 + Math.random() * 60;
  }

  if (state !== 'game') return;
  // トンネルの遠い所は周期的なので、行き過ぎたら気づかれないように戻す（終わりなく続いて見える）
  const off = cam.x - hub.x0;
  if (off > HUB_WRAP) cam.x -= HUB_P;
  else if (off < -HUB_WRAP) cam.x += HUB_P;

  // 初めて避難所に入ったとき
  if (!hubShelterSeen && cam.y > HUB_S + .6) {
    hubShelterSeen = true;
    toast('小さな部屋。水と食料が置いてある。……誰が補充しているのだろう。', 5);
  }
  setPrompt(useLabel());
}

// 階層を出るとき：蛍光灯の唸りを元の大きさに戻す
function hubLeave() {
  if (humGain && actx) humGain.gain.setTargetAtTime(.07, actx.currentTime, .2);
  lightLevel = 1;
}

// ---------- 茶色い扉 ----------
CELL_USE[T_HUBDOOR] = {
  label: c => {
    if (world !== hub) return '';
    const n = hub.doorNum.get(c.i);
    return n === undefined ? '' : `[E] 「${n}」の扉を開ける`;
  },
  use: c => hubOpenDoor(hub.doorNum.get(c.i)),
};

function hubOpenDoor(n) {
  state = 'transition';
  setPrompt('');
  const back = { x: cam.x, y: cam.y, a: cam.a };
  noiseHit(.12, 'bandpass', 1800, 4, .15, .005);                     // 取っ手を回す
  setTimeout(() => noiseHit(1.1, 'bandpass', 240, 2.5, .3, .1), 220); // 重い扉が軋みながら開く
  fadeTo(1, 1.3);
  animFn = dt => { cam.x += Math.cos(cam.a) * dt * .15; cam.y += Math.sin(cam.a) * dt * .15; walkAmt = .7; };
  setTimeout(() => {
    animFn = null;
    if (n === 0) {
      // Level 0 へ（新しい Level 0）
      hubLeave();
      doGlitch(.4);
      enterLevel0(true);
      placePlayer(level0.spawn);
      state = 'game';
      fadeTo(0, 1.8);
      setTimeout(() => toast('……黄色い壁紙。湿ったカーペットの匂い。', 5), 1500);
    } else if (n === 1) {
      hubLeave();
      arriveLevel1('hub');
    } else if (n >= 2 && n <= 5) {
      hubLeave();
      if (n === 2) enterLevel2('door'); else if (n === 3) enterLevel3('door'); else if (n === 4) enterLevel4('door'); else enterLevel5('door');
    } else if (n === 6) {
      hubLeave();
      enterLevel6('door');
    } else {
      unlockMouse();
      showMsg(`<div>LEVEL ${n}</div><div class="jp">扉の向こうへは進めなかった。<br>この先（Level ${n}）は……まだ作られていません。</div><div class="k">PRESS ENTER</div>`, () => {
        // The Hub に戻る：扉を閉めて、元の場所に立つ
        placePlayer(back);
        state = 'game';
        fadeTo(0, .9);
        noiseHit(.7, 'lowpass', 95, 1, .5, .005);
        lockMouse();
      });
    }
  }, 1500);
}

// ---------- 黒い扉 ----------
CELL_USE[T_BLACKDOOR] = {
  label: () => world === hub ? '[E] 黒い扉を調べる' : '',
  use: () => {
    noiseHit(.1, 'lowpass', 160, 1, .35, .003);                       // 叩くと鈍い音がする
    setTimeout(() => noiseHit(.1, 'lowpass', 160, 1, .3, .003), 260);
    toast('取っ手も鍵穴もない。こちら側からは開けられないようだ。', 4);
  },
};

// ---------- 避難所の物資 ----------
SPRITE_LABEL.hubwater = '[E] アーモンドウォーターを飲む';
SPRITE_LABEL.hubfood = '[E] 缶詰を取る';
SPRITE_LABEL.hubcot = '[E] 少し休む';
SPRITE_LABEL.hublog = '[E] 記録帳を読む';

SPRITE_USE.hubwater = () => {
  noiseHit(.15, 'bandpass', 2400, 3, .08, .005);   // 瓶の蓋を開ける
  setTimeout(gulp, 250);
  calm = 35;
  toast('アーモンドウォーターを飲んだ。ほんのり甘い。……ケースの瓶は、一本も減っていない。', 5);
};
SPRITE_USE.hubfood = () => {
  rustle();
  setTimeout(() => noiseHit(.2, 'bandpass', 1600, 2, .1, .01), 400);   // 缶を開ける
  calm = Math.max(calm, 20);
  toast('缶詰をひとつ取って食べた。棚を見ると、取ったはずの場所にまた缶が並んでいる。', 5);
};
SPRITE_USE.hubcot = () => {
  state = 'transition';
  setPrompt('');
  rustle();
  fadeTo(.85, 1.2);
  setTimeout(() => { fadeTo(0, 1.5); state = 'game'; calm = 35; toast('少し横になった。ここでは、何も起きない気がする。', 5); }, 2600);
};

// 記録帳：ここを通った人たちの書き込み（いつも違うページが開いている）
const HUB_LOG = [
  '「番号の扉は、その数字の階層につながっている。0 は真ん中にある」',
  '「黒い扉は、こっちからはどうやっても開かない。私はあの扉から出てきたのに」',
  '「ここに来てから、あの唸り声を一度も聞いていない」',
  '「水も缶詰も、いつ来ても減っていない。補充している人を見た者はいない」',
  '「番号が一つ増えるごとに、扉までの距離は三倍になる。6 の扉まではかなり歩く」',
  '「端を確かめようとして、二日歩いた。同じ景色が続くだけだった。戻ってきた」',
  '「ここがいちばんよく眠れる。ベッドは硬いけど」',
  '「誰か、2 の扉の先を見た人はいるか」（下に別の字で「まだ」とだけある）',
];
SPRITE_USE.hublog = () => {
  rustle();
  toast('記録帳を開いた。' + HUB_LOG[(Math.random() * HUB_LOG.length) | 0], 7);
};
