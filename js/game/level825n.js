// ---------- Level 825 η（錆びた鉄塔の野） ----------
// ・黒い地面に、錆びた鉄塔が果てなく立つ。足元は滑りやすい。
let level825n = null;

function enterLevel825n(how) {
  const w = level825n = buildLevel825n(levelSeed()); w.seed = lastSeed;
  bkEnter('level825n', w, 'LEVEL 825 η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '澄んだ空なのに、太陽がどこにも無い。' });
  Object.assign(bkL, {  });
}
function updateLevel825n(dt) {
  const s = bkTick('level825n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level825n', {
  pool: bkAny('青白い水たまりに飛び込む', ['Level 0 η'], '水の底は、湿ったカーペットだった。'),
  pit: bkAny('落とし穴に落ちる', ['The Void'], '足が滑った。'),
  tower: bkAny('先の曇った鉄塔に登る', ['The End', 'Level 999 η'], '雲の中で、手すりの感触が変わった。'),
});
