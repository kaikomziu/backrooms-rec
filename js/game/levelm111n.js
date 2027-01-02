// ---------- Level -111 η（悠か忘却の都市） ----------
// ・果てのない静かな都市と、丘の風車。敵はいない。
let levelm111n = null;

function enterLevelm111n(how) {
  const w = levelm111n = buildLevelm111n(levelSeed()); w.seed = lastSeed;
  bkEnter('levelm111n', w, 'LEVEL -111η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '青い空と風車。人の気配はないが、不思議と怖くない。' });
  Object.assign(bkL, {  });
}
function updateLevelm111n(dt) {
  const s = bkTick('levelm111n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('levelm111n', {
  gate: bkAny('古い関所をくぐる', ['Level -8 η', 'Level -39 η', 'A Long Forgotten Exclamation'], '関所の先で、空の色が変わった。'),
  tunnel: bkAny('トンネルの扉を開ける', ['Level 892 η', 'Level 20 η'], '長い通路を抜けた。'),
  station: bkAny('止まったバスの停留所の扉を開ける', ['Level 20 η', 'Level 11'], '発車の音が、遠くで聞こえた。'),
  board: bkNote('色あせた掲示板を読む', '「Forgotten 11（忘却の十一）」。その下の地図は、ほとんど白い。'),
});
