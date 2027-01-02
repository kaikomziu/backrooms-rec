// ---------- Level 522 η（知識迷宮） ----------
// ・天井まで届く本棚の迷路。ここでは、小さな声で。
let level522n = null;

function enterLevel522n(how) {
  const w = level522n = buildLevel522n(levelSeed()); w.seed = lastSeed;
  bkEnter('level522n', w, 'LEVEL 522 η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '紙と木の匂い。自分の心臓の音が聞こえる。' });
  Object.assign(bkL, {  });
}
function updateLevel522n(dt) {
  const s = bkTick('level522n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level522n', {
  aisle: bkAny('静かな通路を引き返す', ['Level 555 η'], '本棚の並びが、少し広くなった。'),
  read: bkAny('本の間の道を抜ける', ['Level 1986 η'], '本棚の向こうは、開けた場所だった。'),
  book: bkNote('本を一冊読む', ['迷宮の絵が描かれた本。読み終えると、道が変わった気がする。', '誰かの日記。「もっと本を読みたい」で始まる。', '白紙。最後の一行だけ、「静かに」。']),
});
