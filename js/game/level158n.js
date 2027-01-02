// ---------- Level 158 η（空っぽの商業施設） ----------
// ・三階建ての無人のモール。店はすべてシャッターが下りている。
let level158n = null;

function enterLevel158n(how) {
  const w = level158n = buildLevel158n(levelSeed()); w.seed = lastSeed;
  bkEnter('level158n', w, 'LEVEL 158 η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '広い通路に、自分の足音だけ。画面には読めない広告。' });
  Object.assign(bkL, {  });
}
function updateLevel158n(dt) {
  const s = bkTick('level158n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level158n', {
  cloth: bkAny('売り場の服にくるまる', ['Level 140 η'], 'あたたかい。目を開けると、別の場所だった。'),
  glass: bkAny('両開きのガラス扉を開ける', ['Level 475 η'], '扉の向こうに、光があった。'),
  yard: bkAny('店のバックヤードに入る', ['Level -3 η'], '段ボールの間を抜けた。'),
  vision: bkNote('大型の画面を見る', '知らない言葉の広告。隅に、読み取れない二次元コード。'),
});
