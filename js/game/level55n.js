// ---------- Level 55 η（帰りたい森） ----------
// ・黒い雲の下の暗い森。墓石と、人が住んでいた跡。帰りたくなる。
let level55n = null;

function enterLevel55n(how) {
  const w = level55n = buildLevel55n(levelSeed()); w.seed = lastSeed;
  bkEnter('level55n', w, 'LEVEL 55 η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '土と雨の匂い。帰りたい、という気持ちがふくらんでいく。' });
  Object.assign(bkL, {  });
}
function updateLevel55n(dt) {
  const s = bkTick('level55n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level55n', {
  well: bkAny('古井戸に入る', ['The Void'], '底は、なかった。'),
  water: bkAny('水路に流されてみる', ['Level 37'], '気がつくと、白いタイルの水辺だった。'),
  manhole: bkAny('マンホールを開ける', ['Level 8 η'], 'はしごを下りた。'),
  grave: bkNote('墓石の名前を読む', '知らない名前。でも、どこかで聞いた気がする。'),
});
