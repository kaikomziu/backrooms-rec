// ---------- Level 23.3 η（無限の社） ----------
// ・石段と鳥居と本殿が続く、静かな境内。
let level23x3n = null;

function enterLevel23x3n(how) {
  const w = level23x3n = buildLevel23x3n(levelSeed()); w.seed = lastSeed;
  bkEnter('level23x3n', w, 'LEVEL 23.3η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '鳥の声。石段の先に、本殿が見える。空気が澄んでいる。' });
  Object.assign(bkL, {  });
}
function updateLevel23x3n(dt) {
  const s = bkTick('level23x3n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level23x3n', {
  portal: bkAny('光る鳥居をくぐる', ['Level 420 η'], '草の匂いのする原へ出た。'),
  christ: bkAny('静かな礼拝の間へ', ['Level 23 η'], '扉の先は、同じ形の別の社殿だった。'),
  buddha: bkAny('線香の匂いのする間へ', ['Level 23.1 η'], '線香の煙の中を抜けた。'),
  pray: bkNote('本殿に手を合わせる', '賽銭箱の向こうは、暗くて静かだ。気持ちが落ち着いた。'),
  water: bkTake('手水の水を飲む', ['冷たい水'], i => `${i}を口に含んだ。`, 45),
});
