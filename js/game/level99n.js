// ---------- Level 99 η（人類の夜明け） ----------
// ・滝と青い淵と白い浜。「レベルの意思」が、帰るか住むかを選ばせてくれる。／ 出口：帰還（The Frontrooms）・移住（安全な階層）
let level99n = null;

function enterLevel99n(how) {
  const w = level99n = buildLevel99n(levelSeed()); w.seed = lastSeed;
  bkEnter('level99n', w, 'LEVEL 99η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '澄んだ空気。滝の音。白い浜の真ん中に、光の柱が立っている。' });
  Object.assign(bkL, {  });
}
function updateLevel99n(dt) {
  const s = bkTick('level99n', dt); if (!s) return;
  const { L } = s;
  if (Math.random() < dt * 1.2) noiseHit(.7, 'lowpass', 900, .4, Math.max(.01, .08 - Math.hypot(s.x - 16, s.y - 3) * .002), .12);
  setPrompt(useLabel());
}
bkUses('level99n', {
  will: ['光の柱に触れる', () => { ask({ title: 'レベルの意思', text: '声がする。「帰りますか。移りますか。ここに住みますか」', options: ['帰る', '移る', 'ここに住む'] }).then(i => { if (i === 0) { const L = bkL; L.busy = true; fadeTo(1, 2); setTimeout(() => { if (bkL === L) { fadeTo(0, 1); enterFrontrooms('lv99'); } }, 2200); } else if (i === 1) { const a = ['Level 11', 'Level 4', 'Level 420 η', 'Level 3645 η', 'Level 966 η'].filter(n => l20Has(n)); bkGo(a[Math.random() * a.length | 0], '光が強くなって、足もとの砂が消えた。'); } else if (i === 2) toast('「分かりました」。食べ物にも電気にも、困らないらしい。', 4.5); }); }],
  home: bkNote('浜の家をのぞく', '小さな台所に灯りがついている。誰でも住めるようにしてある。'), pool: bkTake('淵の水を飲む', ['冷たい水'], i => `${i}が体にしみる。`, 30),
});
