// ---------- Level 0.91 η（黒いロビー） ----------
// ・壁も床も天井も黒い。濃い霧で、数歩先も見えない。
let level091n = null;

function enterLevel091n(how) {
  const w = level091n = buildLevel091n(levelSeed()); w.seed = lastSeed;
  bkEnter('level091n', w, 'LEVEL 0.91 η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '黒い霧。光が、吸い込まれていく。' });
  Object.assign(bkL, {  });
}
function updateLevel091n(dt) {
  const s = bkTick('level091n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level091n', {
  wall: bkAny('壁を抜ける', ['Level 0 η', 'Level 0 η', 'Level 0.89 η'], '抜けた先は、少し明るかった。'),
  thick: bkAny('霧の濃いほうへ突き進む', ['The Frontrooms', 'Level 0 η'], '霧が、急に晴れた。'),
  dizzy: bkNote('立ち止まる', 'めまいと吐き気。長くはいられない。'),
});
