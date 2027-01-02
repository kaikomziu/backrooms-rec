// ---------- Level 560 η（タイルの迷路） ----------
// ・シャワー室のようなタイル張りの迷路。深い青の液がたまっている。
let level560n = null;

function enterLevel560n(how) {
  const w = level560n = buildLevel560n(levelSeed()); w.seed = lastSeed;
  bkEnter('level560n', w, 'LEVEL 560η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '水の匂いと、肌寒さ。青いものには、触れないほうがいい。' });
  Object.assign(bkL, { dr: 2 });
}
function updateLevel560n(dt) {
  const s = bkTick('level560n', dt); if (!s) return;
  const { L } = s;
  if ((L.dr -= dt) < 0) { L.dr = 1.5 + Math.random() * 3; blip(900 + Math.random() * 300, .03, 'sine', .015); }
  setPrompt(useLabel());
}
bkUses('level560n', {
  blue: bkAny('水色の扉を開ける', ['Level 499 η', 'Level 37'], '扉の先も、水の音がした。'),
  iron: bkAny('最上部の鉄の扉を開ける', ['Level 906 η', 'Level 358 η'], '鉄の扉が、きしんで開いた。'),
  crawl: bkAny('狭い通路を這って進む', ['Level 930 η', 'Level 8 η'], '這い出た先は、ロッカーの中だった。'),
  fall: bkAny('青い液のたまりに足を入れる', ['Level 665 η'], '底が、なかった。'),
});
