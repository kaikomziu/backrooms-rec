// ---------- Level 616 η（裏道） ----------
// ・山に挟まれた、夏の一本道。いちばん安全な場所のひとつ。
let level616n = null;

function enterLevel616n(how) {
  const w = level616n = buildLevel616n(levelSeed()); w.seed = lastSeed;
  bkEnter('level616n', w, 'LEVEL 616 η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '蝉もいない、静かな夏。看板の道の駅は、いつまでも現れない。' });
  Object.assign(bkL, {  });
}
function updateLevel616n(dt) {
  const s = bkTick('level616n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level616n', {
  tunnel: bkAny('トンネルに入る', ['Level 95 η'], '橙の灯りの中を歩いた。'),
  side: bkAny('舗装のない横道へ入る', ['Level 13 η'], '草を分けて進んだ。'),
  sport: bkAny('停まったスポーツカーに乗る', ['Level 617 η'], 'エンジンがひとりでに回った。'),
  sign: bkNote('看板を読む', '「道の駅 寝番　この先 500m」。さっきも見た。'),
});
