// ---------- Level 906 η（水族館） ----------
// ・静かな水族館。水槽には、もういないはずの魚も泳いでいる。
let level906n = null;

function enterLevel906n(how) {
  const w = level906n = buildLevel906n(levelSeed()); w.seed = lastSeed;
  bkEnter('level906n', w, 'LEVEL 906 η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '水の音と、青い光。涼しくて、足音が吸いこまれる。' });
  Object.assign(bkL, {  });
}
function updateLevel906n(dt) {
  const s = bkTick('level906n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level906n', {
  roof: bkAny('出口の自動ドアを通る', ['Level 37', 'Level 7'], '潮の匂いが、濃くなった。'),
  tank: bkNote('大きな水槽をのぞく', ['図鑑でしか見たことのない魚が、目の前を横切る。', '手を振ると、群れが向きを変えた。']),
});
