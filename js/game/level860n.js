// ---------- Level 860 η（誰もいないパーティー） ----------
// ・風船のあるパーティー会場とも、展示室ともつかない白い部屋。
let level860n = null;

function enterLevel860n(how) {
  const w = level860n = buildLevel860n(levelSeed()); w.seed = lastSeed;
  bkEnter('level860n', w, 'LEVEL 860 η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '静かだ。自分の足音が、壁に吸い込まれる。' });
  Object.assign(bkL, {  });
}
function updateLevel860n(dt) {
  const s = bkTick('level860n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level860n', {
  bed: bkAny('「寝室」で眠る', ['Level 36.8 η', 'Level 36 η'], '目を覚ますと、白いベッドの上だった。'),
  balloon: bkAny('風船を逆にたどる', ['Level 0 η'], '風船が途切れた先は、黄色かった。'),
  art: bkNote('白黒の肖像を見る', 'どれも違う人の顔。この会場で、人の気配はこれだけだ。'),
});
