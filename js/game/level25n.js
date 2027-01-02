// ---------- Level 25 η（作りかけの階層） ----------
// ・黄ばんだコンクリートと、抜けた天井。雑に作られたような場所。
let level25n = null;

function enterLevel25n(how) {
  const w = level25n = buildLevel25n(levelSeed()); w.seed = lastSeed;
  bkEnter('level25n', w, 'LEVEL 25 η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '見上げると、梁と配線と、その先の闇。' });
  Object.assign(bkL, {  });
}
function updateLevel25n(dt) {
  const s = bkTick('level25n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level25n', {
  paper: bkAny('黄ばんだ壁紙を抜ける', ['Level 0 η'], '紙をくぐるように、ロビーに出た。'),
  stair: bkAny('ときどき現れる階段を登る', ['Level 1'], '登りきると、倉庫だった。'),
  blue: bkAny('青く変色した壁を抜ける', ['Level 34 η', 'Level 27 η'], '青の向こうへ抜けた。'),
  lamp: bkNote('つながっていない照明を見る', '配線が切れているのに、点いている。'),
});
