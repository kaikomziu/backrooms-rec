// ---------- Level 0.002（瞬く大廊下） ----------
// ・息苦しいほど長い大廊下。明かりが激しく瞬く。まれに休める広間がある。
let level0002f = null;

function enterLevel0002f(how) {
  const w = level0002f = buildLevel0002f(levelSeed()); w.seed = lastSeed;
  bkEnter('level0002f', w, 'LEVEL 0.002', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : 'ぱち、ぱち、と明かりが瞬く。胸がざわつく。' });
  Object.assign(bkL, {  });
}
function updateLevel0002f(dt) {
  const s = bkTick('level0002f', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level0002f', {
  back: bkAny('瞬きに合わせて目を閉じる', ['Level 0 η'], '目を開けると、明かりは落ち着いていた。'),
  meal: bkTake('広間の食事を調べる', ['缶詰', 'アーモンドウォーター'], i => `${i}があった。`, 45),
});
