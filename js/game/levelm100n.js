// ---------- Level -100 η（凍てついた山脈） ----------
// ・雪と氷の山の夜。光はなく、風が強い。洞窟の泉だけが温かい。
let levelm100n = null;

function enterLevelm100n(how) {
  const w = levelm100n = buildLevelm100n(levelSeed()); w.seed = lastSeed;
  bkEnter('levelm100n', w, 'LEVEL -100 η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '痛いほど冷たい風。長くは持たない。' });
  Object.assign(bkL, {  });
}
function updateLevelm100n(dt) {
  const s = bkTick('levelm100n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('levelm100n', {
  acid: bkAny('泡立つ泉に飛びこむ', ['Level 8'], '緑の泡に包まれた。'),
  alm: bkAny('アーモンドウォーターの泉に潜る', ['The Void', 'Level 102 η'], '甘い匂いの底へ。'),
  moon: bkAny('雲の切れ間の月へ跳ぶ', ['Level 399'], '月が、近づいた。'),
  warm: bkNote('洞窟の火にあたる', '指の感覚が戻ってくる。'),
});
