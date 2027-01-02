// ---------- Level 0.5（水没した医務室） ----------
// ・停電した区画の奥。脚を浸す水と、狭い医務室の廊下。
let level05w = null;

function enterLevel05w(how) {
  const w = level05w = buildLevel05w(levelSeed()); w.seed = lastSeed;
  bkEnter('level05w', w, 'LEVEL 0.5', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '脚にまとわりつく水。暗くて、狭い。' });
  Object.assign(bkL, {  });
}
function updateLevel05w(dt) {
  const s = bkTick('level05w', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level05w', {
  up: bkAny('乾いた非常扉を開ける', ['Level 0 η', 'Level 1'], '扉の先には、床があった。'),
  chart: bkNote('濡れたカルテを読む', '文字はにじんで読めない。日付だけが、何度も書き直されている。'),
});
