// ---------- Level 0.4 η（雨の屋敷） ----------
// ・雨音の響く、だだっ広い住宅。白い両開きの戸とクローゼット。
let level04n = null;

function enterLevel04n(how) {
  const w = level04n = buildLevel04n(levelSeed()); w.seed = lastSeed;
  bkEnter('level04n', w, 'LEVEL 0.4 η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : 'サーッという雨の音。ひんやりとして、湿っぽい。' });
  Object.assign(bkL, {  });
}
function updateLevel04n(dt) {
  const s = bkTick('level04n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level04n', {
  stair: bkAny('冷たい風の来る階段を上る', ['Level 0.1', 'Level 0 η'], '階段を上りきると、空気が変わった。'),
  umb: bkAny('「晴れた心に、傘はもういらない」の扉を開ける', ['Level 135.1 η', 'Level 0.43 η'], '扉の外は、雨上がりだった。'),
  closet: bkNote('クローゼットを開ける', ['びしょ濡れの黒いタキシードが、山になっている。', 'ニコニコマークの服。赤黒い染みがある。', '読めない文字の、紫の T シャツ。']),
  window: bkNote('白く曇った窓に近づく', '外から、バン、と窓を叩く音。……離れる。'),
});
