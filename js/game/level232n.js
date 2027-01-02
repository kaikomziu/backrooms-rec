// ---------- Level 232 η（初夏の麦畑と湖） ----------
// ・青空の下、麦畑と森と湖が果てなく続く。穏やかな階層。
let level232n = null;

function enterLevel232n(how) {
  const w = level232n = buildLevel232n(levelSeed()); w.seed = lastSeed;
  bkEnter('level232n', w, 'LEVEL 232η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : 'やわらかい風と、青い匂い。誰もいない初夏。' });
  Object.assign(bkL, {  });
}
function updateLevel232n(dt) {
  const s = bkTick('level232n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level232n', {
  steps: bkAny('何にもつながっていない階段を上る', ['Level 233 η'], '最後の段の先に、床があった。'),
  deep: bkAny('森の奥の灰色の砂利道へ入る', ['Level -14 η'], '葉の色が、だんだん抜けていった。'),
  lake: bkNote('湖の水を飲む', '底まで青く澄んでいる。そのまま飲めた。'),
  ear: bkNote('麦の穂にさわる', 'よく実っている。収穫する人はいないらしい。'),
});
