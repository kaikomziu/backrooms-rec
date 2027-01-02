// ---------- Level 0.41（朽ちたロビー） ----------
// ・緑がかった壁と、赤い明かり。天井は割れ、所々が欠けている。
let level041 = null;

function enterLevel041(how) {
  const w = level041 = buildLevel041(levelSeed()); w.seed = lastSeed;
  bkEnter('level041', w, 'LEVEL 0.41', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '赤い蛍光灯が瞬く。何もかもが、腐りかけている。' });
  Object.assign(bkL, {  });
}
function updateLevel041(dt) {
  const s = bkTick('level041', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level041', {
  chunk: bkAny('欠けた場所に踏み込む', ['The Void'], '欠けた先には、何も無かった。'),
  noclip: bkAny('壁を抜けてみる', ['Level 0 η', 'Level 0.98'], 'どこかへ抜けた。'),
  wire: bkNote('垂れ下がった照明を見る', '引きちぎられたようにぶら下がっている。'),
});
