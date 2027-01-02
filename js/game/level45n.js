// ---------- Level 45 η（無限のお化け屋敷） ----------
// ・教室の飾りつけ、暗い日本家屋、病院、団地が続くお化け屋敷。／ 出口：暗い通路（44η・48η・61η）・ごくまれな「出口」の扉
let level45n = null;

function enterLevel45n(how) {
  const w = level45n = buildLevel45n(levelSeed()); w.seed = lastSeed;
  bkEnter('level45n', w, 'LEVEL 45η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : 'お化け屋敷の入口らしい。暗くて、湿っている。どこかで、布のこすれる音。' });
  Object.assign(bkL, { scare: 16 });
}
function updateLevel45n(dt) {
  const s = bkTick('level45n', dt); if (!s) return;
  const { L } = s;
  if ((L.scare -= dt) < 0) { L.scare = 24 + Math.random() * 26; doGlitch(.3); noiseHit(.3, 'bandpass', 1200, 2, .18, .06); toast(['わっ、という声がして、白い影が引っ込んだ。', '首すじに、冷たい物が触れた。', '下駄の音が、後ろで止まった。'][Math.random() * 3 | 0], 3.5); }
  setPrompt(useLabel());
}
bkUses('level45n', {
  deep: bkAny('暗い通路を進む', ['Level 44 η', 'Level 48 η', 'Level 61 η'], '飾りつけが途切れて、本物の闇になった。'),
  exit: ['「出口」の扉を開ける', () => { if (Math.random() < .6) { doGlitch(.4); placePlayer({ x: 35, y: 36, a: 0 }); toast('扉の先は、入口だった。', 3.5); return; } const a = ['Level 421.1 η', 'Level 42.1 η', 'Level 42 η', 'Level 31 η', 'Level 109 η'].filter(n => l20Has(n)); if (a.length) bkGo(a[Math.random() * a.length | 0], '今度こそ外だった。……来た方の階層だ。'); }],
  ghost: bkNote('お化け役に挨拶する', 'ぺこりと頭を下げた。「危ないほうへは行かないで」と小声で言った。', 5), card: bkNote('順路の札を読む', '「順路はありません」。'),
});
