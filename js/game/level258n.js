// ---------- Level 258 η（孤島の小屋） ----------
// ・エメラルドの海に浮かぶ、小さな砂浜の島と青いトタン屋根の小屋。
let level258n = null;

function enterLevel258n(how) {
  const w = level258n = buildLevel258n(levelSeed()); w.seed = lastSeed;
  bkEnter('level258n', w, 'LEVEL 258η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '波の音だけがする。蒸し暑い昼。ここには、自分しかいない。' });
  Object.assign(bkL, {  });
}
function updateLevel258n(dt) {
  const s = bkTick('level258n', dt); if (!s) return;
  const { L } = s;
  if (Math.random() < dt * .3) noiseHit(1.6, 'lowpass', 380, .5, .07, .3);
  setPrompt(useLabel());
}
bkUses('level258n', {
  door: bkAny('開けたままの扉を抜ける', ['Level 4 η'], '扉の先は、元の通路だった。'),
  can: bkAny('流れ着いた缶を飲む', ['Level 102 η'], '喉を通る冷たさと一緒に、景色が消えた。'),
  sink: bkAny('誰も要らないと思いながら沈む', ['Level 138 η'], '水の中で、目を閉じた。'),
  star: bkAny('流れ星の方へ海を進む', ['Level 314 N', 'Level 515 η', 'Level 102 η'], '一時間ほど歩くと、星の落ちた所に着いた。'),
  table: bkNote('小屋の机を見る', '簡素な机に、古い日記が置いてある。'),
});
