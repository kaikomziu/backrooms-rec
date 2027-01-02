// ---------- Level 750 η（退屈かリスクかの部屋） ----------
// ・タイルの床とコンクリートの壁、大きな窓。安全だが何もない。
let level750n = null;

function enterLevel750n(how) {
  const w = level750n = buildLevel750n(levelSeed()); w.seed = lastSeed;
  bkEnter('level750n', w, 'LEVEL 750η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '静かな広間。水の瓶と菓子が一つずつ。それ以外は、何も起きない。' });
  Object.assign(bkL, {  });
}
function updateLevel750n(dt) {
  const s = bkTick('level750n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level750n', {
  window: bkAny('窓をすり抜ける', ['Level 233', 'Level 420.2 η', 'Level 999 η', 'Level 4 η', 'Level 11'], '窓の外は、見たことのない場所だった。'),
  stairs: bkAny('階段を下り続ける', ['Level 233', 'Level 420.2 η', 'Level 999 η'], '何百段も下りた先に、扉があった。'),
  snack: bkTake('水と菓子を取る', ['水とスナックバー'], i => `${i}を食べた。味は普通だ。`, 45),
});
