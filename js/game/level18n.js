// ---------- Level 18 η（警告色の町） ----------
// ・白い東南アジア風の町並みを、赤と橙の光が染める夜。雨と水たまり。／ 記事の出口（19η・500η・338η）はまだ無いので、入口へ戻る道（17η・339η）を置いている
let level18n = null;

function enterLevel18n(how) {
  const w = level18n = buildLevel18n(levelSeed()); w.seed = lastSeed;
  bkEnter('level18n', w, 'LEVEL 18η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '夜の町。街灯の光が引き伸ばされて、何もかもが赤と橙に見える。' });
  Object.assign(bkL, { beep: 25 });
}
function updateLevel18n(dt) {
  const s = bkTick('level18n', dt); if (!s) return;
  const { L } = s;
  if (!L.rain) { L.rain = bkRain(level18n, level18n.tex.light); } L.rain.off = (L.t % 70) < 45;
  if (!L.rain.off && Math.random() < dt * 12) noiseHit(.12, 'highpass', 1800, .6, .06, .02);
  if ((L.beep -= dt) < 0) { L.beep = 40 + Math.random() * 40; for (let i = 0; i < 3; i++) setTimeout(() => blip(1480, .3, 'square', .035), i * 420); toast('どこからともなくビープ音がした。少し気分が悪い。', 3.5); }
  setPrompt(useLabel());
}
bkUses('level18n', {
  gate: bkAny('町のゲートの扉を開ける', ['Level 17 η', 'Level 339 η'], 'ゲートを抜けると、雨の音が遠くなった。'), smell: bkNote('潮の匂いをかぐ', '潮の匂いがする。海は、どこにも見えない。'),
});
