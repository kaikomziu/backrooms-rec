// ---------- Level 4635 η（衰退の遊戯室） ----------
// ・白と二色の壁に、色とりどりの床。ボールプールと遊具の部屋。
let level4635n = null;

function enterLevel4635n(how) {
  const w = level4635n = buildLevel4635n(levelSeed()); w.seed = lastSeed;
  bkEnter('level4635n', w, 'LEVEL 4635 η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '蛍光灯の下の、誰もいない遊び場。ここは長くいる場所ではない。' });
  Object.assign(bkL, {  });
}
function updateLevel4635n(dt) {
  const s = bkTick('level4635n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level4635n', {
  escape: bkAny('「避難経路」の扉を開ける', ['Level !', 'Level 44.4 η'], '非常灯が、赤くなった。'),
  balls: bkAny('深いボールプールに潜る', ['Level 421'], '色の底は、暗かった。'),
  ceil: bkAny('天井板を外して調べる', ['Level 100 η', 'Level 6'], '天井裏は、どこまでも暗い。'),
  vending: bkNote('自動販売機を使う', '知らない国のレトルト食品が出てきた。'),
});
