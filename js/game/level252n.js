// ---------- Level 252 η（聞いている部屋） ----------
// ・クリーム色の壁と大理石の部屋が連なる。この空間は、感想を聞いている。
let level252n = null;

function enterLevel252n(how) {
  const w = level252n = buildLevel252n(levelSeed()); w.seed = lastSeed;
  bkEnter('level252n', w, 'LEVEL 252η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : 'どこか前のほうで、コツコツと足音。誰もいない。' });
  Object.assign(bkL, { st: 6 });
}
function updateLevel252n(dt) {
  const s = bkTick('level252n', dt); if (!s) return;
  const { L } = s;
  if ((L.st -= dt) < 0) { L.st = 5 + Math.random() * 7; for (let i = 0; i < 3; i++) setTimeout(() => blip(140, .05, 'square', .02), i * 380); }
  setPrompt(useLabel());
}
bkUses('level252n', {
  door: bkAny('奥の扉を開ける', ['Level 0', 'Level 4', 'Level 188'], '扉は、こちらの都合に合わせたように開いた。'),
  voice: ['[E] この空間に、感想を言う', (s, L) => { if (L.busy || TALK.on) return; L.busy = true; ask({ name: '部屋', text: '声は、よく響いた。何と言う？', choices: ['ここは狭い', 'ここは暗い', 'ここに居続けたい', 'ここは危険だ'] }).then(i => { L.busy = false; doGlitch(.4); if (i === 0) { world.fogK = .022; toast('部屋が、ひとまわり大きくなった気がする。', 3.5); } else if (i === 1) { lightLevel = 1.35; toast('明かりが、少し強くなった。', 3.5); } else if (i === 2) bkGo(['Level 0', 'Level 11', 'Level 5'][Math.random() * 3 | 0], '……次の瞬間、別の場所に立っていた。'); else { lightLevel = .45; toast('照明器具が、ひとつ弾けた。', 3.5); } }); }],
});
