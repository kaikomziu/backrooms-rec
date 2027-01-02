// ---------- Level 0.1 Zenith Station（星の見える基地） ----------
// ・現実から切り離された宇宙の基地。窓の外は星。
let level01w = null;

function enterLevel01w(how) {
  const w = level01w = buildLevel01w(levelSeed()); w.seed = lastSeed;
  bkEnter('level01w', w, 'LEVEL 0.1 ZENITH STATION', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '低い駆動音。窓の外の、いちばん明るい星を誰かが太陽と呼んでいた。' });
  Object.assign(bkL, {  });
}
function updateLevel01w(dt) {
  const s = bkTick('level01w', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level01w', {
  walk: bkAny('黄色い区画へ歩いていく', ['Level 0 η'], '歩くうちに、壁が黄色くなった。'),
  screen: bkNote('観測画面を見る', '「出発まで 0 秒」のまま止まっている。'),
  star: bkNote('窓の外を見る', '右上に、小さく明るい星。'),
});
