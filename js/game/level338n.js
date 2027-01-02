// ---------- Level 338 η（緑の夜間灯の廊下） ----------
// ・緑の夜間灯に照らされた、静かすぎる廊下と部屋。
let level338n = null;

function enterLevel338n(how) {
  const w = level338n = buildLevel338n(levelSeed()); w.seed = lastSeed;
  bkEnter('level338n', w, 'LEVEL 338η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '緑の灯り。時計の秒針の音だけが、どこまでも響いている。' });
  Object.assign(bkL, { tick: 1 });
}
function updateLevel338n(dt) {
  const s = bkTick('level338n', dt); if (!s) return;
  const { L } = s;
  if ((L.tick -= dt) < 0) { L.tick = 1; blip(1500, .02, 'square', .012); }
  setPrompt(useLabel());
}
bkUses('level338n', {
  neon: bkAny('「Publiczone」のネオンを追う', ['Level 339 η'], 'ネオンを追ううち、夜の町に出た。'),
  locker: bkAny('ロッカーに囲まれた所をすり抜ける', ['Level -3 η'], '床の下へ抜けた。'),
  scroll: bkAny('掛け軸に触れる', ['Level -666 η'], '墨の中へ引き込まれた。'),
  mirror: bkAny('鏡の中のものを割る', ['The Insanity town η'], '割れた向こうに、町があった。'),
  clock: bkNote('時計を見る', '秒針は進むのに、分針が動かない。'),
});
