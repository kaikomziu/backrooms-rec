// ---------- Level -178 η（温泉ホステル） ----------
// ・湯と寝床と談話室が、どこまでも続く。敵はいない。／ 出口：玄関（77η・77.1η）・VIPルーム（420.1η）・個室（77.2η）・特別室（178.1η）
let levelm178n = null;

function enterLevelm178n(how) {
  const w = levelm178n = buildLevelm178n(levelSeed()); w.seed = lastSeed;
  bkEnter('levelm178n', w, 'LEVEL -178η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '湯の匂いと、紫色の明かり。入ったとたん、気持ちがすっと静まった。' });
  Object.assign(bkL, {  });
}
function updateLevelm178n(dt) {
  const s = bkTick('levelm178n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('levelm178n', {
  genkan: bkAny('玄関のスライドドアを開ける', ['Level 77 η', 'Level 77.1 η'], '引き戸の向こうに、ネオンの通りがあった。'), vip: bkDoor('「VIPルーム」の扉を開ける', 'Level 420.1 η', '通路の先は、広い屋敷だった。'),
  room: bkDoor('「個室」の扉を開ける', 'Level 77.2 η', '個室のはずが、邸宅が広がっていた。'), special: bkDoor('「xNxJ向け特別室」の扉を開ける', 'Level 178.1 η', '扉の向こうは、静かな宿だった。'),
  bath: bkNote('湯に浸かる', 'ちょうどいい湯加減だ。疲れが溶けていく。汚れた湯は、いつのまにか澄んでいる。', 5), vending: bkTake('自販機を使う', ['瓶の牛乳', 'お茶', '炭酸水'], i => `${i}が出てきた。お金は要らないらしい。`, 30),
});
