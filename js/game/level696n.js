// ---------- Level 696 η（高層階と照葉樹の森） ----------
// ・薄暗い高級な商業ビルの上層階と、窓の外の森。
let level696n = null;

function enterLevel696n(how) {
  const w = level696n = buildLevel696n(levelSeed()); w.seed = lastSeed;
  bkEnter('level696n', w, 'LEVEL 696η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '照明を落とした上の階。柱は大理石で、奥に森が見える。' });
  Object.assign(bkL, {  });
}
function updateLevel696n(dt) {
  const s = bkTick('level696n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level696n', {
  lift: bkAny('エレベーターに乗る', ['Level 110 η'], '扉が閉まり、長く上がり続けた。'),
  fire: bkAny('防火扉を開ける', ['Level 697 η'], '扉の先は、別の階だった。'),
  cubicle: bkAny('受電設備の扉を開ける', ['Level 510 η'], '唸る箱の中へ、吸い込まれた。'),
  tank: bkNote('生け簀をのぞく', '鮮魚が泳いでいる。毎日、いつのまにか増えるらしい。'),
  sushi: bkTake('寿司をつまむ', ['赤身', '白身', '玉子'], i => `${i}をいただいた。驚くほどうまい。`, 45),
});
