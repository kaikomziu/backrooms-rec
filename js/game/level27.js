// ---------- Level 27（洞窟の温泉） ----------
// ・滝の落ちる小さな温泉。敵はいない。落ち着く場所。
let level27 = null;

function enterLevel27(how) {
  const w = level27 = buildLevel27(levelSeed()); w.seed = lastSeed;
  bkEnter('level27', w, 'LEVEL 27', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '湯気と水の音。ここなら、少し休めそうだ。' });
  Object.assign(bkL, {  });
}
function updateLevel27(dt) {
  const s = bkTick('level27', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level27', {
  stair: bkAny('滝の横の階段を上る', ['Level 0 η'], '流れに沿って歩くと、黄色い明かりが見えた。'),
  soak: bkNote('足を浸す', '温かい。頭が、すっきりしてくる。'),
  drink: bkTake('温泉の水を汲む', ['ミネラルの多い温かい水'], i => `${i}を飲んだ。元気が出る。`, 45),
});
