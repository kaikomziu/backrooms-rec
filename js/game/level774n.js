// ---------- Level 774 η（秘密基地） ----------
// ・薄暗い部屋に、デスクトップパソコンがずらりと並ぶ。涼しくて快適。
let level774n = null;

function enterLevel774n(how) {
  const w = level774n = buildLevel774n(levelSeed()); w.seed = lastSeed;
  bkEnter('level774n', w, 'LEVEL 774η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : 'パソコンのファンの音と、空調の風。どの画面も点いている。' });
  Object.assign(bkL, {  });
}
function updateLevel774n(dt) {
  const s = bkTick('level774n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level774n', {
  cafe: bkAny('「ソフトウェア工房」の扉を開ける', ['Level 77.2 η', 'Level 420.1 η'], '扉の先も、静かな部屋だった。'),
  net: bkAny('画面の中の道をたどる', ['Level 8 η', 'Level 6 η'], '気がつくと、画面の向こうに立っていた。'),
  hall: bkAny('自販機の裏の扉を開ける', ['Level 6.1 η', 'Level 280 η'], '裏口の先は、にぎやかだった。'),
  pc: bkNote('パソコンを使う', ['回線はやけに速い。……外との連絡はできないようだ。', 'Windows と Linux が両方入っている。', '書きかけのコードが残っている。最後の行はコメントだけだ。']),
  vend: bkTake('自販機を使う', ['アーモンドウォーター', '缶コーヒー'], i => `${i}を買った。代金は取られない。`, 45),
});
