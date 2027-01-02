// ---------- Level -14 η（穏やかな枯れ森） ----------
// ・早朝の薄暗い枯れ森と、小さな滝。争う気持ちが消える。
let levelm14n = null;

function enterLevelm14n(how) {
  const w = levelm14n = buildLevelm14n(levelSeed()); w.seed = lastSeed;
  bkEnter('levelm14n', w, 'LEVEL -14η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '朝もやの枯れ森。胸のつかえが、すっと消えていく。' });
  Object.assign(bkL, { tk: 2 });
}
function updateLevelm14n(dt) {
  const s = bkTick('levelm14n', dt); if (!s) return;
  const { L } = s;
  if ((L.tk -= dt) < 0) { L.tk = 2.5; blip(220 + Math.random() * 60, .5, 'sine', .006); }
  setPrompt(useLabel());
}
bkUses('levelm14n', {
  gravel: bkAny('霧の砂利道を進み続ける', ['Level -14', 'Level -11 η', 'Level 0'], '砂利の音が変わり、景色が変わった。'),
  camp: bkAny('キャンプ地が見える方へ進む', ['Level 14 η'], '霧が晴れると、緑が濃くなった。'),
  ruin: bkAny('「14」と書かれた廃墟に入る', ['Level 14', 'Level 14 (OLD)'], '中は、静まりかえった病院だった。'),
  fall: bkNote('滝の音を聞く', '水の音だけがする。何も、怒れない。'),
  box: bkTake('木箱を開ける', ['缶詰', '乾電池', '水筒'], i => `${i}を見つけた。`, 45),
});
