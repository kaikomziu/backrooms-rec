// ---------- Level 980 η（沢山の部屋部屋） ----------
// ・ホテルの客室、駅、プール。木の扉が、部屋と部屋をでたらめにつなぐ。
let level980n = null;

function enterLevel980n(how) {
  const w = level980n = buildLevel980n(levelSeed()); w.seed = lastSeed;
  bkEnter('level980n', w, 'LEVEL 980 η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '扉の色で、部屋の雰囲気が変わる。お菓子の置かれた机もある。' });
  Object.assign(bkL, {  });
}
function updateLevel980n(dt) {
  const s = bkTick('level980n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level980n', {
  pool: bkAny('「プール」に潜る', ['Level -753 η'], '水の底の光をくぐった。'),
  hotel: bkAny('木目の扉を抜け落ちる', ['Level 488 η'], '床の模様が、近づいてきた。'),
  exit: bkAny('白い扉を開ける', ['Level 6.1 η'], '料理の匂いがした。'),
  sweets: bkNote('お菓子をもらう', '個包装のチョコ。誰かの置き手紙つき。「ご自由にどうぞ」'),
});
