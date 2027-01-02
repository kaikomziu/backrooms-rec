// ---------- Level 27 η（施錠された扉の街） ----------
// ・鍵のかかった建物がどこまでも続く。黒い姿の友好的な人がいる。
let level27n = null;

function enterLevel27n(how) {
  const w = level27n = buildLevel27n(levelSeed()); w.seed = lastSeed;
  bkEnter('level27n', w, 'LEVEL 27η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '扉はどれも閉まっている。たまに、内側から明かりが漏れている。' });
  Object.assign(bkL, {  });
}
function updateLevel27n(dt) {
  const s = bkTick('level27n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level27n', {
  yellow: bkAny('黄色い家の扉を開ける', ['Level 337 η', 'Level 0'], '扉の先は、黄色い壁の部屋だった。'),
  first: bkAny('鍵のかかった扉に入る', ['Level 30 η'], '扉をすり抜けた。'),
  neon: bkAny('ネオンの漏れる扉に入る', ['Level 77.01 η'], '低い音楽が聞こえてきた。'),
  stone: bkAny('石造りの家の扉を開ける', ['Level 66 η', 'Level -753 η'], '石の廊下へ出た。'),
  blue: bkAny('青い家の扉を開ける', ['Level 334 η'], '青い扉の先は、別の家だった。'),
  red: bkAny('赤い家の扉を開ける', ['Level -2 η', 'Level 2 η'], '赤い扉の向こうは、熱い通路だった。'),
  villager: bkNote('黒い人影に話しかける', '身ぶりで「開いている家もある」と教えてくれた。'),
});
