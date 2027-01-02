// ---------- Level 135.1 η（雨音の唄） ----------
// ・雨の降り続く、日本の住宅街。手には、いつのまにか透明な傘。
let level135p1n = null;

function enterLevel135p1n(how) {
  const w = level135p1n = buildLevel135p1n(levelSeed()); w.seed = lastSeed;
  bkEnter('level135p1n', w, 'LEVEL 135.1 η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : 'サァ……と雨。傘に当たる音が、歌のように聞こえる。' });
  Object.assign(bkL, {  });
}
function updateLevel135p1n(dt) {
  const s = bkTick('level135p1n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level135p1n', {
  shop: bkAny('傘のいらない店に入る', ['Level 26 η', 'Level 0.4 η'], '傘を閉じると、屋根の下にいた。'),
  umb: bkAny('ビニール傘に、そっと触れる', ['Level 80 η', 'Level 113 η'], '雨音が、遠くなった。'),
  phone: bkNote('スマホの時計を見る', '午前 10 時。ずっと、午前 10 時だ。'),
});
