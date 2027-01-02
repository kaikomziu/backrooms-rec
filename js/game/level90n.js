// ---------- Level 90 η（改修工事） ----------
// ・下へ無限に伸びる、改修中の高層ビル。屋上にはクレーン。
let level90n = null;

function enterLevel90n(how) {
  const w = level90n = buildLevel90n(levelSeed()); w.seed = lastSeed;
  bkEnter('level90n', w, 'LEVEL 90η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '屋上の風。工具が散らばり、橙の灯が点滅している。' });
  Object.assign(bkL, {  });
}
function updateLevel90n(dt) {
  const s = bkTick('level90n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level90n', {
  mat: bkAny('建築資材の山に埋もれる', ['Level 20'], '資材の下は、別の場所につながっていた。'),
  cool: bkAny('クーラーボックスの中をのぞきこむ', ['Level 55'], '冷気の中へ、吸いこまれた。'),
  lift: bkAny('エレベーターで下の階へ行く', ['Level 8 η'], 'どこまでも下りて、扉が開いた。'),
  rest: bkAny('ビルの中のレストランに入る', ['Level 6.1 η'], '料理の匂いがした。'),
  park: bkAny('駐車スペースに近づく', ['Level 503 η'], '白線をまたいだ瞬間、景色が変わった。'),
  board: bkAny('ゆるんだ足場板に乗る', ['The Void', 'Level 11'], '板が外れた。'),
  edge: bkNote('下を見下ろす', '下の階が、霞んで見えなくなるまで続いている。'),
  tea: bkTake('氷の中の飲み物を取る', ['冷えたお茶', 'アーモンドウォーター'], i => `${i}を手に入れた。`, 45),
});
