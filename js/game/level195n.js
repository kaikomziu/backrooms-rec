// ---------- Level 195 η（金属の森） ----------
// ・木も草も水も、すべて金属でできた森。長くいてはいけない。
let level195n = null;

function enterLevel195n(how) {
  const w = level195n = buildLevel195n(levelSeed()); w.seed = lastSeed;
  bkEnter('level195n', w, 'LEVEL 195 η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '風が枝を鳴らすと、硬い音がする。銀色の水面は、鏡のようだ。' });
  Object.assign(bkL, {  });
}
function updateLevel195n(dt) {
  const s = bkTick('level195n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level195n', {
  mine: bkAny('坑道の入口へ戻る', ['Level 2', 'Level 3'], '坑道の奥で、蒸気の音がした。'),
  tunnel: bkAny('金属の回廊を進む', ['Level 8', 'Level 8 η'], '足音の響きが、石に変わった。'),
  fruit: bkNote('金色の実を拾う', 'ずしりと重い。食べ物ではなさそうだ。'),
});
