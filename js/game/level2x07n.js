// ---------- Level 2.07 η（海上プラント） ----------
// ・厚い雲の下の海と、石油プラットフォーム。空気は有害。
let level2x07n = null;

function enterLevel2x07n(how) {
  const w = level2x07n = buildLevel2x07n(levelSeed()); w.seed = lastSeed;
  bkEnter('level2x07n', w, 'LEVEL 2.07η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '油のにおいの風。装備が無ければ、長くは持たない。' });
  Object.assign(bkL, { cough: 20 });
}
function updateLevel2x07n(dt) {
  const s = bkTick('level2x07n', dt); if (!s) return;
  const { L } = s;
  if ((L.cough -= dt) < 0) { L.cough = 24; doGlitch(.25); toast('咳が止まらない。この空気は吸い続けられない。', 3); } if (Math.random() < dt * .3) noiseHit(1.2, 'lowpass', 220, .6, .14, .2);
  setPrompt(useLabel());
}
bkUses('level2x07n', {
  room: bkAny('室内を探索する', ['Level 2.04 η'], '扉を抜けると、よく似た別の施設だった。'),
  stair: bkAny('階段を使う', ['Level 2.02 η'], '下りきると、景色が違った。'),
  fall: bkAny('足場の下へすり抜ける', ['Level 2 η'], '水面を通り抜けて、配管の通路に落ちた。'),
  sea: bkNote('海を見下ろす', '黒い波に、油の膜が光っている。'),
  mask: bkTake('装備箱を開ける', ['防毒マスクの替え', '保護手袋'], i => `${i}があった。`, 45),
});
