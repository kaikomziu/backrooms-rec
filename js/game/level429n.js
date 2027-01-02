// ---------- Level 429 η（要求過多の住宅地） ----------
// ・現代の住宅地。人はいない。置かれたメモやパソコンは、読みすぎないこと。
let level429n = null;

function enterLevel429n(how) {
  const w = level429n = buildLevel429n(levelSeed()); w.seed = lastSeed;
  bkEnter('level429n', w, 'LEVEL 429 η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '靄のかかった午後。窓を見ないようにして歩く。' });
  Object.assign(bkL, {  });
}
function updateLevel429n(dt) {
  const s = bkTick('level429n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level429n', {
  hall: bkAny('エントランスの扉を開ける', ['Level -429 η', 'Level 431 η'], '扉の先は、広いホールだった。'),
  alley: bkAny('細い路地を通り抜ける', ['Level 310 η', 'Level 0.12 η'], '路地の出口は、違う景色だった。'),
  memo: bkNote('メモ帳をめくる', ['「-616」という数字が、何度も書かれている。閉じる。', '買い物のメモ。牛乳、電池、帰り道。', '途中から、同じ一文だけになっている。']),
});
