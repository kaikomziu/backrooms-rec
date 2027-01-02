// ---------- Level 0.66 η（赤い図書館） ----------
// ・赤く染まった図書館が続く。本はどれも赤い表紙。読みすぎないこと。
let level066n = null;

function enterLevel066n(how) {
  const w = level066n = buildLevel066n(levelSeed()); w.seed = lastSeed;
  bkEnter('level066n', w, 'LEVEL 0.66 η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '鼻をつく匂いと、どこかの画面から響く鼓動。' });
  Object.assign(bkL, {  });
}
function updateLevel066n(dt) {
  const s = bkTick('level066n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level066n', {
  back: bkAny('赤みの薄いほうへ引き返す', ['Level 0 η'], '赤さが抜けると、黄色い壁だった。'),
  up: bkAny('赤い階段を上り続ける', ['Level 0.66', 'Level -1'], '上った先は、寒かった。'),
  book: bkNote('赤い本を開く', ['読めない文字。挿絵は、医学書のようだ。', 'ページをめくるたび、赤が嫌になっていく。閉じる。']),
});
