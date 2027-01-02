// ---------- Level Electric Light η（電灯の塔） ----------
// ・鉄の塔と、果てしない街灯の階層。色によって意味が違う。
let levelelightn = null;

function enterLevelelightn(how) {
  const w = levelelightn = buildLevelelightn(levelSeed()); w.seed = lastSeed;
  bkEnter('levelelightn', w, 'LEVEL ELECTRIC LIGHT η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '一つだけ灯の点いた部屋を出ると、外だった。街灯が、地平まで並んでいる。' });
  Object.assign(bkL, {  });
}
function updateLevelelightn(dt) {
  const s = bkTick('levelelightn', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('levelelightn', {
  phone: bkAny('スマホで白い部屋の映像を見る', ['Level 12'], '画面の白に、目が吸い込まれた。'),
  blue: bkAny('青い街灯の光を浴び続ける', ['Level 34 η'], '青い光の中で、三十四秒を数えた。'),
  starhole: bkAny('星の形の穴に入る', ['The star η'], '星の底へ落ちた。'),
  round: bkAny('丸い穴に入る', ['Level 3.14 η'], '円の中へ落ちていく。'),
  red: bkNote('赤い街灯を見る', 'あの赤い光の下には、入らないほうがいい。'),
  tower: bkNote('塔を見上げる', '中は空っぽに見える。骨組みだけが、空へ続いている。'),
});
