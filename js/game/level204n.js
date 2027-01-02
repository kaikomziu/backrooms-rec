// ---------- Level 204 η（音のない扉の部屋） ----------
// ・白い壁紙の部屋と廊下が、木の扉でつながる。自分の声しか聞こえない。
let level204n = null;

function enterLevel204n(how) {
  const w = level204n = buildLevel204n(levelSeed()); w.seed = lastSeed;
  bkEnter('level204n', w, 'LEVEL 204η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '自分の足音さえ聞こえない。開けた扉は、後ろで閉まる。' });
  Object.assign(bkL, { sh: 30 });
}
function updateLevel204n(dt) {
  const s = bkTick('level204n', dt); if (!s) return;
  const { L } = s;
  if ((L.sh -= dt) < 0) { L.sh = 34; toast('置いたはずの物が、消えている。', 3); }
  setPrompt(useLabel());
}
bkUses('level204n', {
  dark: bkAny('照明のない部屋で長くすごす', ['Level 205 η'], '暗さに目が慣れたころ、壁が変わった。'),
  reopen: bkAny('開いていた扉を閉めて、もう一度開ける', ['Level 234 η'], '同じ扉の先が、違っていた。'),
  break: bkAny('扉を壊す', ['Level 90 η'], '木が割れた。向こうは、風の吹く屋上だった。'),
  box: bkAny('荷物の入った段ボールをすり抜ける', ['Level 📦 η'], '段ボールの中は、思ったより広かった。'),
  say: bkNote('声を出す', '自分の声だけが、妙にはっきり聞こえた。'),
});
