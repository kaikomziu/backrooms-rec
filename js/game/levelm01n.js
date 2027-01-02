// ---------- Level -0.1 η（閉店した喫茶店） ----------
// ・明かりの消えた、小さな喫茶店。時計が 24 時になる前に出ること。
let levelm01n = null;

function enterLevelm01n(how) {
  const w = levelm01n = buildLevelm01n(levelSeed()); w.seed = lastSeed;
  bkEnter('levelm01n', w, 'LEVEL -0.1 η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : 'コーヒーの匂いの残り。……帰らなくていい、という気がしてくる。' });
  Object.assign(bkL, {  });
}
function updateLevelm01n(dt) {
  const s = bkTick('levelm01n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('levelm01n', {
  sleep: bkAny('席で眠る', ['Level 1'], '目を覚ますと、コンクリートの床だった。'),
  plate: bkAny('食器を一枚割る', ['Level 0.1'], '割れる音と同時に、明かりが赤くなった。'),
  clock: bkNote('時計を見る', '針は 23 時台。急いだほうがいい。'),
  dish: bkNote('食べかけの皿を見る', '冷えきって、傷んでいる。食べない。'),
});
