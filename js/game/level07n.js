// ---------- Level 0.7 η（和のマニラルーム） ----------
// ・襖と畳の続く、静かな和室。敵は入れない。休める場所。
let level07n = null;

function enterLevel07n(how) {
  const w = level07n = buildLevel07n(levelSeed()); w.seed = lastSeed;
  bkEnter('level07n', w, 'LEVEL 0.7 η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '畳の匂い。不思議なほど、静かで落ち着く。' });
  Object.assign(bkL, {  });
}
function updateLevel07n(dt) {
  const s = bkTick('level07n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level07n', {
  kanji: bkAny('特徴の違う襖を開ける', ['The Manila Room', 'Level 0 η'], '襖の先は、また別の静けさだった。'),
  green: bkAny('緑の引き戸を開ける', ['Level 11', 'Level 4'], '戸の外に出た。'),
  doc: bkNote('本棚の資料を読む', ['階層の出方をまとめた手書きの紙。「扉をよく見ること」。', '「ここは休むための部屋。長くいすぎないように」と書いてある。']),
  fridge: bkTake('和風の冷蔵庫を開ける', ['アーモンドウォーター', '冷えた麦茶', 'おにぎり'], i => `${i}があった。`, 45),
});
