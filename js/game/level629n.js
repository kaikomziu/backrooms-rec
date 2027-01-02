// ---------- Level 629 η（森の舗装路） ----------
// ・秋の曇り空。森を抜ける道と、警報の装置。
let level629n = null;

function enterLevel629n(how) {
  const w = level629n = buildLevel629n(levelSeed()); w.seed = lastSeed;
  bkEnter('level629n', w, 'LEVEL 629η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '曇り空の森の道。柱の上の警報器は、黙っている。' });
  Object.assign(bkL, { siren: 45 });
}
function updateLevel629n(dt) {
  const s = bkTick('level629n', dt); if (!s) return;
  const { L } = s;
  if ((L.siren -= dt) < 0) { L.siren = 70; for (let i = 0; i < 4; i++) setTimeout(() => blip(520, .9, 'sawtooth', .05), i * 1100); toast('警報が鳴り始めた。耳をふさいで、離れたほうがいい。', 4); }
  setPrompt(useLabel());
}
bkUses('level629n', {
  dusk: bkAny('日が落ちるまで歩く', ['Level 419 η', 'Level 83 η'], '日が沈むと、道は違う町へ続いていた。'),
  sign: bkAny('看板をすり抜ける', ['Level 114 η'], '看板の裏側へ抜けた。'),
  siren: bkAny('止まった警報器をすり抜ける', ['Level 218 η'], '鉄の柱を通り抜けた。'),
  alarm: bkAny('警報を聞き続ける', ['Level 338 η', 'Level 39 η', 'Level 36 η'], '耳鳴りのあと、静かな場所にいた。'),
  bench: bkNote('ベンチを調べる', '鉄条網の向こうへ投げようとした跡がある。やめておく。'),
});
