// ---------- __NAME__（__JA__） ----------
// ・（ここに、どんな階層か・進み方・入口・出口を、3〜5 行で書く）
let __ID__ = null;        // いまの地形（build__CAP__ の戻り値）
let __PRE__L = null;      // この階層の状態。入るたびに作り直す

// how：着き方。'rewind'（続きから）・'dev'（開発用）・それ以外は、来た所の名前
function enter__CAP__(how) {
  __ID__ = build__CAP__(levelSeed()); __ID__.seed = lastSeed;
  world = __ID__; scene = '__ID__';
  setLevelName('__LABEL__'); saveProgress('__ID__');
  __PRE__L = { t: 0, read: false };
  placePlayer(__ID__.spawn);
  animFn = null; fxFilter = ''; lightLevel = 1; setPrompt('');
  state = 'transition'; doGlitch(.5); fadeTo(0, 2);
  setTimeout(() => { if (state === 'transition' && scene === '__ID__') state = 'game'; }, 1000);
  const msg = how === 'rewind' ? '……テープは、ここから続いている。' : '……知らない部屋に立っていた。';
  setTimeout(() => { if (scene === '__ID__') toast(msg, 5); }, 1800);
}

// 毎フレーム呼ばれる。dt：前のコマからの秒数
function update__CAP__(dt) {
  if (!__PRE__L || state !== 'game') return;
  __PRE__L.t += dt;
  setPrompt(useLabel());                 // これが無いと「[E] …」が出ない
}

// 書き置き
SPRITE_LABEL.__ID___note = '[E] 書き置きを読む';
SPRITE_USE.__ID___note = () => {
  __PRE__L.read = true;
  openReader(['<h3>書き置き</h3><p>右下の部屋に、扉がある。</p>', '<p>開けたら、振り返らないこと。</p>'], 0);
};

// 出口。行き先は、ここを変える
const __UP___TO = 'Level 1';
SPRITE_LABEL.__ID___exit = '[E] 扉を開ける';
SPRITE_USE.__ID___exit = () => {
  state = 'transition'; setPrompt('');
  noiseHit(.5, 'bandpass', 420, 2, .2, .04);     // 扉のきしむ音
  fadeTo(1, 1);
  setTimeout(() => l20Gate(__UP___TO, '扉の先は、暗い。', () => { state = 'game'; fadeTo(0, 1); }, '__ID__'), 1100);
};
