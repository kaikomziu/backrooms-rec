// ---------- Level 68 η（果てない果樹園） ----------
// ・地中海のような果樹園と石垣の小屋。夜は霧で危うくなる。
let level68n = null;

function enterLevel68n(how) {
  const w = level68n = buildLevel68n(levelSeed()); w.seed = lastSeed;
  bkEnter('level68n', w, 'LEVEL 68η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '果物の甘い匂いと、乾いた風。日があるうちは安全だ。' });
  Object.assign(bkL, { night: 0 });
}
function updateLevel68n(dt) {
  const s = bkTick('level68n', dt); if (!s) return;
  const { L } = s;
  if (L.night > 0) { L.night += dt; const k = Math.min(1, L.night / 8); lightLevel = 1 - k * .65; world.fogK = .018 + k * .1; }
  setPrompt(useLabel());
}
bkUses('level68n', {
  night: bkAny('夜の霧の中を歩く', ['Level 17 η', 'Level 57 η', 'Level 995 η', 'Level 1079'], '霧が晴れると、知らない夜だった。'),
  cellar: bkAny('小屋の地下で夜を待つ', ['Level 66 η'], '石の段の下で、朝は来なかった。'),
  portal: bkAny('光る門をくぐる', ['Level 420 η'], 'くぐると、風の匂いが変わった。'),
  clean: bkAny('やけにきれいな扉を開ける', ['Level 420.1 η', 'Level -14 η'], '扉の先は、しんと静かだった。'),
  fruit: bkTake('実をもぐ', ['ぶどう', 'オレンジ', 'いちじく', 'ざくろ'], i => `${i}を収穫した。`, 45),
  dusk: ['[E] 小屋で日暮れまで休む', (s, L) => { if (L.night > 0) return; L.night = .01; toast('日が傾いて、霧が出てきた。', 4); }],
});
