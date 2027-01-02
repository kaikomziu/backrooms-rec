// ---------- Level 🥞 η（パンケーキの釜戸） ----------
// ・海に囲まれた小島のカフェ。行儀よく食事をすれば、安全な場所へ送ってくれる。
let levelpancake = null;

function enterLevelpancake(how) {
  const w = levelpancake = buildLevelpancake(levelSeed()); w.seed = lastSeed;
  bkEnter('levelpancake', w, 'LEVEL 🥞 η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '焼きたての甘い匂い。潮風が気持ちいい。長居はしないほうがいい。' });
  Object.assign(bkL, {  });
}
function updateLevelpancake(dt) {
  const s = bkTick('levelpancake', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('levelpancake', {
  thanks: bkAny('食事を済ませて、行き先を頼む', ['Level 1', 'Level 11'], '「またのお越しを」。扉の先は、安全な場所だった。'),
  door: bkAny('入口の扉をすり抜ける', ['Level 399', 'Level 6 η'], '甘い匂いが遠ざかった。'),
  menu: bkNote('メニューを読む', 'パンケーキ、パンケーキ、パンケーキ。飲み物はアーモンドウォーター。'),
});
