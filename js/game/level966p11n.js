// ---------- Level 966.11 η（コンピューター室） ----------
// ・未完成のようなコンピューター室と、その廊下と倉庫。
let level966p11n = null;

function enterLevel966p11n(how) {
  const w = level966p11n = buildLevel966p11n(levelSeed()); w.seed = lastSeed;
  bkEnter('level966p11n', w, 'LEVEL 966.11 η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : 'ファンの回る音。どの画面にも、古い壁紙の写真。' });
  Object.assign(bkL, {  });
}
function updateLevel966p11n(dt) {
  const s = bkTick('level966p11n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level966p11n', {
  back: bkAny('来た道の合板扉を開ける', ['Level 966 η', 'Level 77 η'], '扉の先は、元の場所に近かった。'),
  board: bkNote('ホワイトボードを読む', '「再起動してから帰ること」と書いてある。'),
});
