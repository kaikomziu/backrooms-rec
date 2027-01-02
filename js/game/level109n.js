// ---------- Level 109 η（日没後の遊園地） ----------
// ・レンガの道と遊具が延々と続く、日没後の遊園地。
let level109n = null;

function enterLevel109n(how) {
  const w = level109n = buildLevel109n(levelSeed()); w.seed = lastSeed;
  bkEnter('level109n', w, 'LEVEL 109η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '日が沈んだばかりの遊園地。遊具は灯っているのに、誰もいない。' });
  Object.assign(bkL, { tune: 6 });
}
function updateLevel109n(dt) {
  const s = bkTick('level109n', dt); if (!s) return;
  const { L } = s;
  if ((L.tune -= dt) < 0) { L.tune = 24; [659, 587, 523, 587, 659].forEach((f, i) => setTimeout(() => blip(f * .98, .35, 'triangle', .022), i * 360)); }
  setPrompt(useLabel());
}
bkUses('level109n', {
  lost: bkAny('迷子センターで待つ', ['Level 11', 'Level 4', 'Level 420 η'], '呼び出しの放送を待つうち、見知った場所にいた。'),
  lift: bkAny('扉の開いたエレベーターに乗る', ['Level 110 η'], '扉が閉まった。'),
  hotel: bkAny('ホテルに入る', ['Level 5'], '回転扉の先は、古いホテルのロビーだった。'),
  ghost: bkAny('お化け屋敷に入る', ['Level 45 η', 'Level 6'], '暗幕をくぐった。'),
  wheel: bkNote('観覧車を見上げる', '空いたゴンドラが、静かに回っている。'),
});
