// ---------- Level 142（アースジャンプスタジオ） ----------
// ・無限に広いVRスタジオ。白い撮影幕と、VRゴーグルの置かれた部屋。
let level142 = null;

function enterLevel142(how) {
  const w = level142 = buildLevel142(levelSeed()); w.seed = lastSeed;
  bkEnter('level142', w, 'LEVEL ELECTRIC LIGHT η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : 'まぶしい白い幕と、撮影用のライト。受付は無人だ。' });
  Object.assign(bkL, {  });
}
function updateLevel142(dt) {
  const s = bkTick('level142', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level142', {
  staff: bkAny('「スタッフオンリー」の扉を開ける', ['Level 11', 'Level 18'], '扉の先は、家電量販店のようだった。'),
  vr: bkNote('VRゴーグルをかける', '青い地球が、足の下を回っている。外した後も、少し浮いている感じがした。'),
  stool: bkNote('スツールに座る', '白い光の中で、時間の感覚がなくなる。'),
  water: bkTake('冷水器と冷蔵庫を開ける', ['冷たい水', '冷凍のピザ'], i => `${i}を手に入れた。周期的に補充されるようだ。`, 45),
});
