// ---------- Level 568 η（おやすみの森） ----------
// ・三日月の下の、明るい夜の森。光るキノコと、強い眠気。
let level568n = null;

function enterLevel568n(how) {
  const w = level568n = buildLevel568n(levelSeed()); w.seed = lastSeed;
  bkEnter('level568n', w, 'LEVEL 568 η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : 'まぶたが重い。光るキノコが、足元を照らしている。' });
  Object.assign(bkL, {  });
}
function updateLevel568n(dt) {
  const s = bkTick('level568n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level568n', {
  moon: bkAny('月へ向かって飛びこむ', ['Level 24'], '体が、空へ抜けた。'),
  shroom: bkAny('光るキノコに顔を寄せる', ['Level 23'], '光の洞窟に立っていた。'),
  window: bkAny('廃墟の割れ窓をくぐる', ['Level 569 η'], '窓枠をまたいだ。'),
  sky: bkNote('空を見上げる', '青緑に光る大きなものが、ゆっくり漂っている。'),
});
