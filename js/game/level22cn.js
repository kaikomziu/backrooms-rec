// ---------- Level 22 η（猫の部屋） ----------
// ・白い壁と木の床の猫カフェのような空間。猫が大勢いる。
let level22cn = null;

function enterLevel22cn(how) {
  const w = level22cn = buildLevel22cn(levelSeed()); w.seed = lastSeed;
  bkEnter('level22cn', w, 'LEVEL 22η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : 'たくさんの猫が、こちらを見上げている。遊ぶまで、帰してくれそうにない。' });
  Object.assign(bkL, { mew: 3 });
}
function updateLevel22cn(dt) {
  const s = bkTick('level22cn', dt); if (!s) return;
  const { L } = s;
  if ((L.mew -= dt) < 0) { L.mew = 5 + Math.random() * 7; const f = 620 + Math.random() * 260; blip(f, .16, 'triangle', .035); setTimeout(() => blip(f * .82, .22, 'triangle', .03), 140); }
  setPrompt(useLabel());
}
bkUses('level22cn', {
  out: bkAny('猫に見送られて扉を開ける', ['Level 4 η', 'Level 11'], '「にゃあ」と一声。扉の外は、見知った通路だった。'),
  play: bkNote('おもちゃで遊ぶ', ['猫じゃらしに、三匹が飛びついた。', '膝に乗られた。しばらく動けない。', '「どこへ行こうとしてるんですか？」という顔で見られた。']),
  treat: bkTake('餌をあげる', ['小魚のおやつ'], i => `${i}をあげると、喉を鳴らした。`, 45),
});
