// ---------- Level 665 η（遊歩道の鍾乳洞） ----------
// ・歩道と手すりと照明のある、寒くて湿った鍾乳洞。地底湖がある。
let level665n = null;

function enterLevel665n(how) {
  const w = level665n = buildLevel665n(levelSeed()); w.seed = lastSeed;
  bkEnter('level665n', w, 'LEVEL 665η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '冷たい鍾乳洞。手すりのある歩道が、奥へ続いている。' });
  Object.assign(bkL, {  });
}
function updateLevel665n(dt) {
  const s = bkTick('level665n', dt); if (!s) return;
  const { L } = s;
  if (Math.random() < dt * .8) blip(1000 + Math.random() * 500, .07, 'sine', .016);
  setPrompt(useLabel());
}
bkUses('level665n', {
  lake: bkAny('地底湖に潜る', ['Level 81 η', 'Level 178 η', 'Level 906 η'], '水の中を進むと、別の水面に顔が出た。'),
  burn: bkAny('植物を燃やす', ['Level 995 η'], '煙が晴れると、麦の匂いがした。'),
  grey: bkAny('灰色の扉を開ける', ['Level 666 η'], '扉の向こうは、紫の夜だった。'),
  bottom: bkAny('湖の底に触れる', ['The Void'], '底が、無かった。'),
  water: bkNote('水面を見る', 'アーモンドウォーターらしい。……飲まないほうがいいと聞いた。'),
});
