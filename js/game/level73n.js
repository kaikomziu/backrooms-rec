// ---------- Level 73 η（孤島の城） ----------
// ・荒れた海に囲まれた島と、銀色の城。城の中は安全。／ 出口：海の上を進む（7）・地下通路（66η・-753η）
let level73n = null;

function enterLevel73n(how) {
  const w = level73n = buildLevel73n(levelSeed()); w.seed = lastSeed;
  bkEnter('level73n', w, 'LEVEL 73η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '海に囲まれた島に、銀色の城が建っている。城の中だけは、静かで安全だ。' });
  Object.assign(bkL, {  });
}
function updateLevel73n(dt) {
  const s = bkTick('level73n', dt); if (!s) return;
  const { L } = s;
  if (s.y > 27 || s.y < 3 || s.x < 4 || s.x > 28) { bkSay('sea' + (L.t / 30 | 0), '水の下を、大きな影が通った。海には近づきすぎないほうがいい。', 4); }
  if (Math.random() < dt * .25) noiseHit(1.4, 'lowpass', 420, .5, .08, .25);
  setPrompt(useLabel());
}
bkUses('level73n', {
  under: bkAny('地下通路へ下りる', ['Level 66 η', 'Level -753 η'], '石の通路は、別の城へつながっていた。'), sea: bkDoor('海の上を歩いて進む', 'Level 7', '足は沈まない。気づくと、水に浸かった家の前にいた。'),
});
