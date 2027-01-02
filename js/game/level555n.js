// ---------- Level 555 η（果てのない図書館） ----------
// ・静かな図書館がどこまでも続く。本のない棚には気をつけること。
let level555n = null;

function enterLevel555n(how) {
  const w = level555n = buildLevel555n(levelSeed()); w.seed = lastSeed;
  bkEnter('level555n', w, 'LEVEL 555 η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '古い紙の匂い。どこかでページをめくる音。' });
  Object.assign(bkL, {  });
}
function updateLevel555n(dt) {
  const s = bkTick('level555n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level555n', {
  maze: bkAny('本棚の迷路へさまよう', ['Level 522 η'], '天井の高い迷路に入りこんだ。'),
  shelf: bkAny('本のない棚に入る', ['The Void', 'The End'], '棚の奥には、何もなかった。'),
  fall: bkAny('本棚をすり抜ける', ['Level 1986 η'], '背表紙の間を、抜けた。'),
  title: bkAny('「よわがいめ」という本を読む', ['Level -22 η'], '鐘の音がして、目の前が暗くなった。'),
  table: bkNote('中庭の机を調べる', 'アーモンドウォーターが置いてある。'),
});
