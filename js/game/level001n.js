// ---------- Level 0.01 η（青い商業施設） ----------
// ・青い蛍光灯に照らされた商業施設。中央の噴水から、甘い匂いの水が流れる。
let level001n = null;

function enterLevel001n(how) {
  const w = level001n = buildLevel001n(levelSeed()); w.seed = lastSeed;
  bkEnter('level001n', w, 'LEVEL 0.01 η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '噴水の音。来たことがないのに、なつかしい。' });
  Object.assign(bkL, {  });
}
function updateLevel001n(dt) {
  const s = bkTick('level001n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level001n', {
  zero: bkAny('「0」と書かれた扉を開ける', ['Level 0 η'], '扉の向こうは、黄色かった。'),
  wifi: bkNote('噴水のそばの画面を見る', 'SSID は「Blue-Emptiness」。パスワードは、見るたびに変わる。'),
  water: bkNote('青い水をのぞく', '甘い匂い。……飲まないほうがよさそうだ。'),
});
